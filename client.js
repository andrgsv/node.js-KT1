const zmq = require('zmq');
const sock = zmq.socket('req');

const args = process.argv.slice(2);
if (args.length != 2) {
    console.log('Запуск: node client.js 1 100');
    process.exit();
}

const min = +args[0];
const max = +args[1];
const secret = Math.floor(Math.random() * (max - min + 1)) + min;

sock.connect('tcp://127.0.0.1:5555');

sock.send(JSON.stringify({ range: `${min}-${max}` }));

sock.on('message', function(data) {
    const msg = JSON.parse(data);
    console.log('Сервер сказал:', msg.answer);

    if (msg.answer === secret) {
        console.log('Сервер угадал!');
        sock.send(JSON.stringify({ hint: 'correct' }));
    } else if (msg.answer < secret) {
        console.log('→ нужно больше');
        sock.send(JSON.stringify({ hint: 'more' }));
    } else {
        console.log('→ нужно меньше');
        sock.send(JSON.stringify({ hint: 'less' }));
    }
});