const MAX_SEED = 4_294_967_295;
const MAX_SEED_SIZE = MAX_SEED + 1;

export function normalizeSeed(seed) {
	if (seed === undefined) {
		return Math.floor(Math.random() * (MAX_SEED + 1));
	}

	if (!Number.isSafeInteger(seed) || seed < 0 || seed > MAX_SEED) {
		throw new TypeError('The --seed flag must be provided with an integer between 0 and 4294967295.');
	}

	return seed;
}

export function deriveSeed(seed, value) {
	let hash = seed;
	for (const character of value) {
		hash = ((hash * 33) + character.codePointAt(0)) % MAX_SEED_SIZE;
	}

	return hash;
}

function createRandom(seed) {
	let state = seed;
	return () => {
		state = ((state * 1_664_525) + 1_013_904_223) % MAX_SEED_SIZE;
		return state / MAX_SEED_SIZE;
	};
}

export function shuffle(items, seed) {
	const shuffled = [...items];
	const random = createRandom(seed);

	for (let index = shuffled.length - 1; index > 0; index--) {
		const swapIndex = Math.floor(random() * (index + 1));
		[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
	}

	return shuffled;
}
