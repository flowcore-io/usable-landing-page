// One process group per replica. Only nginx is reachable from outside the container.
const { spawn } = require('node:child_process');
const { createGuide } = require('./server.cjs');
const words = require('./word-list.cjs');

const key = process.env.USABLE_GUIDE_EMBED_KEY?.trim();
const reader = process.env.USABLE_GUIDE_WORD_LIST_TOKEN?.trim();
if (!key || !reader) throw Error('The guide requires its embed key and Usable Public word-list reader.');
const server = createGuide({
  origin: 'https://www.usable.dev',
  key,
  loadWords: words.loader(() => words.readFragment(reader)),
});
server.listen(8090, '127.0.0.1', () => {
  const web = spawn('nginx', ['-g', 'daemon off;'], {
    stdio: 'inherit',
    env: { PATH: process.env.PATH },
  });
  let stopping = false;
  function stop() {
    if (stopping) return;
    stopping = true;
    web.kill('SIGQUIT');
    setTimeout(() => process.exit(0), 100000).unref();
  }
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);
  web.on('exit', () => process.exit(stopping ? 0 : 1));
});
