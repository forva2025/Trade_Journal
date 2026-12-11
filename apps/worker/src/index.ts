const shutdownSignals = ['SIGINT', 'SIGTERM'] as const;

console.info(JSON.stringify({ level: 'info', service: 'trade-journal-worker', message: 'worker ready' }));

for (const signal of shutdownSignals) {
  process.on(signal, () => {
    console.info(JSON.stringify({ level: 'info', service: 'trade-journal-worker', signal }));
    process.exitCode = 0;
  });
}
