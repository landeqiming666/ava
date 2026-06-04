import fs from 'node:fs';

import test from 'ava';

const log = value => {
	fs.appendFileSync(process.env.ORDER_LOG, `${value}\n`);
};

test('a first', t => {
	log('a:first');
	t.pass();
});

test('a second', t => {
	log('a:second');
	t.pass();
});

test.serial('a serial first', t => {
	log('a:serial:first');
	t.pass();
});

test.serial('a serial second', t => {
	log('a:serial:second');
	t.pass();
});
