const zmq = require('zmq');
const sock = zmq.socket('rep');

sock.bindSync('tcp://127.0.0.1:5555');
console.log('Готов к игре...');

let min = 1, max = 100;

sock.on('message', function(data) {
    const msg = JSON.parse(data);

    if (msg.range) {
        const [a, b] = msg.range.split('-').map(Number);
        min = a;
        max = b;
        console.log(`Клиент загадал число от ${min} до ${max}`);

        const guess = Math.floor((min + max) / 2);
        console.log('Моя попытка:', guess);
        sock.send(JSON.stringify({ answer: guess }));
        return;
    }

    if (msg.hint === 'more') {
        min = Math.floor((min + max) / 2) + 1;
    }
    if (msg.hint === 'less') {
        max = Math.floor((min + max) / 2) - 1;
    }
    if (msg.hint === 'correct') {
        console.log('Я угадал число!');
        return;
    }

    const guess = Math.floor((min + max) / 2);
    console.log('Моя попытка:', guess, `(диапазон ${min}-${max})`);
    sock.send(JSON.stringify({ answer: guess }));
});