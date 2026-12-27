const readline = require("readline");
const { Writable } = require("stream");

// Asks in the terminal. With hidden: true, nothing typed or pasted is shown.
module.exports = function ask(question, { hidden = false } = {}) {
  return new Promise((resolve, reject) => {
    const output = hidden ? new Writable({ write: (chunk, enc, done) => done() }) : process.stdout;
    const rl = readline.createInterface({
      input: process.stdin,
      output,
      terminal: true,
      historySize: 0,
    });
    let answered = false;

    if (hidden) process.stdout.write(question);
    rl.question(hidden ? "" : question, (answer) => {
      answered = true;
      rl.close();
      if (hidden) process.stdout.write("\n");
      resolve(answer);
    });
    rl.on("close", () => {
      if (!answered) reject(new Error("\nCancelled. Nothing was changed."));
    });
  });
};
