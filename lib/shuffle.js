import crypto from 'node:crypto';

export default function shuffle(values, seed) {
	const shuffled = [...values];

	for (let index = shuffled.length - 1; index > 0; index--) {
		const digest = crypto.createHash('sha256').update(`${seed}\0${index}`).digest();
		const random = digest.readUInt32BE(0) / 4_294_967_296;
		const swapIndex = Math.floor(random * (index + 1));
		[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
	}

	return shuffled;
}
