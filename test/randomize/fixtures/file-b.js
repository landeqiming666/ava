import fs from 'node:fs';

import test from 'ava';

const log = value => {
	fs.appendFileSync(process.env.ORDER_LOG, `${value}\n`);
};

test('b first', t => {
	log('b:first');
	t.pass();
});

test('b second', t => {
	log('b:second');
	t.pass();
});
