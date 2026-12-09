import {diagnose} from './diagnostics';

const {capabilities, problems} = diagnose();

for (const [name, capability] of Object.entries(capabilities)) {
  const state = !capability.enabled
    ? 'off'
    : capability.ready
      ? 'ready'
      : 'incomplete';
  console.log(`${name.padEnd(9)} ${state}`);
}

for (const problem of problems) {
  console.log(`${problem.level}: ${problem.message}`);
}

if (problems.some((problem) => problem.level === 'error')) {
  process.exitCode = 1;
}
