function logService(name, version, port, startTime) {
  const duration = Date.now() - startTime;

  console.log(`\n\x1b[36m  ${name} v${version}  ready in ${duration} ms\x1b[0m\n`);
  console.log(`  ➜  Local:   \x1b[32mhttp://localhost:${port}/\x1b[0m`);
//   console.log(`  ➜  Network: \x1b[33muse --host to expose\x1b[0m\n`);
}

module.exports = { logService };