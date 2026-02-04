const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

let document = '';

wss.on('connection', (ws) => {
    console.log('New Client connected');
    ws.send(JSON.stringify({type : 'init' , data : document}));

    ws.on('message' , (message)=>{
        try{
            const parsedMessage = JSON.parse(message);
            if(parsedMessage.type === 'update'){
                document = parsedMessage.data;
                wss.clients.forEach((client)=>{
                    if(client.readyState === WebSocket.OPEN){
                        client.send(JSON.stringify({type : 'update' , data : document}) );
                    }
                })
            }
        }catch(e){
            console.error('Error parsing message:', e);
        }
    });

    ws.on('close', () => {
        console.log('Client disconnected');
    });
});


const port = 5000;
server.listen(port,()=>{
    console.log(`server is listening on port ${port}`);
})