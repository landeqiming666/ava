import {fileURLToPath} from 'node:url';

import {test} from 'tap';

import fixReporterEnv from '../helper/fix-reporter-env.js';
import report from '../helper/report.js';
import TTYStream from '../helper/tty-stream.js';

const {restoreClock} = fixReporterEnv();

test(async t => {
	const {default: Reporter} = await import('../../lib/reporters/default.js');

	const run = (type, sanitizers = []) => t => {
		t.plan(1);

		const logFile = fileURLToPath(new URL(`default.${type.toLowerCase()}.${process.version.split('.')[0]}.log`, import.meta.url));

		const tty = new TTYStream({
			columns: 200,
			sanitizers: [
				...sanitizers,
				report.sanitizers.cwd,
				report.sanitizers.esmLoader,
				report.sanitizers.experimentalWarning,
				report.sanitizers.posix,
				report.sanitizers.tapLoaders,
				report.sanitizers.timers,
				report.sanitizers.version,
			],
		});
		const reporter = new Reporter({
			extensions: ['js'],
			projectDir: report.projectDir(type),
			durationThreshold: 60_000,
			reportStream: tty,
			stdStream: tty,
			watching: type === 'watch',
		});

		return report[type](reporter)
			.then(() => {
				tty.end();
				return tty.asBuffer();
			})
			.then(buffer => report.assert(t, logFile, buffer))
			.catch(t.threw);
	};

	t.test('default reporter - regular run', run('regular'));
	t.test('default reporter - failFast run', run('failFast'));
	t.test('default reporter - second failFast run', run('failFast2'));
	t.test('default reporter - only run', run('only'));
	t.test('default reporter - watch mode run', run('watch'));
	t.test('default reporter - edge cases', run('edgeCases', [report.sanitizers.acorn]));

	t.test('default reporter - timeout', t => {
		restoreClock();

		t.test('single file run', run('timeoutInSingleFile'));
		t.test('multiple files run', run('timeoutInMultipleFiles'));
		t.test('single file with only certain tests matched run', run('timeoutWithMatch'));
		t.test('logs provided during a pending test logged at the end', run('timeoutContextLogs'));
		t.end();
	});

	t.test('default reporter - randomizeTests seed', async t => {
		t.plan(1);

		const tty = new TTYStream({
			columns: 200,
			sanitizers: [],
		});
		const reporter = new Reporter({
			extensions: ['js'],
			projectDir: report.projectDir('regular'),
			durationThreshold: 60_000,
			reportStream: tty,
			stdStream: tty,
			watching: false,
		});

		reporter.startRun({
			bailWithoutReporting: false,
			failFastEnabled: false,
			files: ['test.js'],
			firstRun: true,
			matching: false,
			previousFailures: 0,
			randomizeTestsSeed: 'repeatable',
			status: {
				emptyParallelRun: false,
				selectionInsights: {
					filter: [],
					ignoredFilterPatternFiles: [],
					testFileCount: 1,
					selectionCount: 1,
				},
				on() {
					return () => {};
				},
			},
		});
		reporter.consumeStateChange({
			type: 'stats',
			stats: {
				byFile: new Map(),
				declaredTests: 1,
				failedHooks: 0,
				failedTests: 0,
				failedWorkers: 0,
				files: 1,
				parallelRuns: null,
				finishedWorkers: 1,
				internalErrors: 0,
				remainingTests: 0,
				passedKnownFailingTests: 0,
				passedTests: 1,
				selectedTests: 1,
				sharedWorkerErrors: 0,
				skippedTests: 0,
				timedOutTests: 0,
				timeouts: 0,
				todoTests: 0,
				uncaughtExceptions: 0,
				unhandledRejections: 0,
			},
		});
		reporter.endRun();
		tty.end();

		t.match(tty.asBuffer().toString(), /Randomized test order with seed repeatable/);
	});
});
