import http from 'http';

http.get('http://localhost:5000/uploads/image-1681114366665.png', (res) => {
    console.log('Status:', res.statusCode);
    console.log('Headers:', res.headers);
    res.on('data', (d) => {
        console.log('Data length:', d.length);
    });
}).on('error', (e) => {
    console.error(e);
});
