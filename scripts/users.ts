/**
 * Manage team accounts from the terminal (reads Redis keys from .env.local).
 *
 *   npm run users -- add <username>       asks for the password (or set HT_PASSWORD)
 *   npm run users -- passwd <username>    sets a new password
 *   npm run users -- remove <username>    deletes the account (their sessions stop working)
 *   npm run users -- list
 *
 * Teammates can also be added from the Team page by anyone signed in.
 */
import { checkNewAccount, MIN_PASSWORD, normalizeUsername } from "@/lib/auth/password";
import { createUser, listMembers, removeUser, setPassword } from "@/lib/server/store";

function ask(question: string): Promise<string> {
  return new Promise((resolve) => {
    const stdin = process.stdin;
    process.stdout.write(question);
    if (!stdin.isTTY) {
      let buf = "";
      stdin.setEncoding("utf8");
      stdin.on("data", (c) => (buf += c));
      stdin.on("end", () => resolve(buf.split(/\r?\n/)[0] ?? ""));
      return;
    }
    // Hidden input: nothing is echoed while typing.
    let value = "";
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (ch: string) => {
      for (const c of ch) {
        if (c === "\r" || c === "\n") {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          process.stdout.write("\n");
          return resolve(value);
        }
        if (c === "\u0003") process.exit(130);
        if (c === "\u007f" || c === "\b") value = value.slice(0, -1);
        else value += c;
      }
    };
    stdin.on("data", onData);
  });
}

async function readPassword(): Promise<string> {
  if (process.env.HT_PASSWORD) return process.env.HT_PASSWORD;
  const a = await ask(`Password (at least ${MIN_PASSWORD} characters): `);
  if (!process.stdin.isTTY) return a;
  const b = await ask("Same password again: ");
  if (a !== b) throw new Error("The passwords don't match.");
  return a;
}

async function main() {
  const [cmd, rawName] = process.argv.slice(2);
  const username = normalizeUsername(rawName);

  switch (cmd) {
    case "add": {
      const password = await readPassword();
      const problem = checkNewAccount(username, password);
      if (problem) throw new Error(problem);
      if (!(await createUser(username, password, null))) throw new Error(`"${username}" already exists.`);
      console.log(`Added ${username}.`);
      break;
    }
    case "passwd": {
      const password = await readPassword();
      if (password.length < MIN_PASSWORD) throw new Error(`Passwords need at least ${MIN_PASSWORD} characters.`);
      if (!(await setPassword(username, password))) throw new Error(`No account called "${username}".`);
      console.log(`Changed the password for ${username}.`);
      break;
    }
    case "remove":
      if (!(await removeUser(username))) throw new Error(`No account called "${username}".`);
      console.log(`Removed ${username}.`);
      break;
    case "list": {
      const members = await listMembers();
      if (members.length === 0) console.log("No accounts yet. Add one with: npm run users -- add <username>");
      for (const m of members) console.log(`${m.username.padEnd(24)} added ${m.createdAt.slice(0, 10)}${m.createdBy ? ` by ${m.createdBy}` : ""}`);
      break;
    }
    default:
      console.log("Usage: npm run users -- add|passwd|remove <username>  |  npm run users -- list");
      process.exitCode = 1;
  }
}

main().catch((e: unknown) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
