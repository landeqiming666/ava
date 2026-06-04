import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import test from '@ava/test';

import {fixture} from '../helpers/exec.js';

const fixtureDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');

async function runWithSeed(seed) {
	const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'ava-randomize-'));
	const orderLog = path.join(directory, 'order.log');

	await fixture(['--concurrency=1', '--shuffle', `--seed=${seed}`, 'file-a.js', 'file-b.js'], {
		cwd: fixtureDir,
		env: {ORDER_LOG: orderLog},
	});

	const contents = await fs.readFile(orderLog, 'utf8');
	return contents.trim().split('\n');
}

test('shuffle seed makes file and concurrent test order reproducible', async t => {
	const firstRun = await runWithSeed(123);
	const secondRun = await runWithSeed(123);
	const differentSeed = await runWithSeed(456);

	t.deepEqual(firstRun, secondRun);
	t.notDeepEqual(firstRun, differentSeed);
});

test('serial tests keep declaration order when concurrent tests are shuffled', async t => {
	const order = await runWithSeed(123);
	const firstSerial = order.indexOf('a:serial:first');
	const secondSerial = order.indexOf('a:serial:second');

	t.true(firstSerial !== -1);
	t.true(secondSerial > firstSerial);
});

test('seed implies shuffle', async t => {
	const seedOnly = await fixture(['--concurrency=1', '--seed=123', 'file-a.js', 'file-b.js'], {
		cwd: fixtureDir,
		env: {ORDER_LOG: path.join(await fs.mkdtemp(path.join(os.tmpdir(), 'ava-randomize-')), 'order.log')},
	});

	t.regex(seedOnly.stdout, /Using shuffle seed 123/);
});
