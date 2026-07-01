import http from 'http';

function checkUrl(url) {
    const options = {
        headers: { 'Accept': 'image/webp,image/apng,image/*,*/*;q=0.8' }
    };
    http.get(url, options, (res) => {
        console.log(url, '-> Status:', res.statusCode, 'Content-Type:', res.headers['content-type']);
    }).on('error', (e) => {
        console.error(url, '-> Error:', e.message);
    });
}

checkUrl('http://localhost:3000/images/sampleimage.jpg');
checkUrl('http://localhost:3000/images/sample.jpg');
checkUrl('http://localhost:3000/uploads/image-1690894877381.jpg');
checkUrl('http://localhost:3000/uploads/image-1681114366665.png');
