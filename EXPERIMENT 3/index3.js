/*write a Node.js program to create a basic http server that handles different url routes the server should:
display"home page" when the user visits/.
display "about page" when the user visits/about.
return a 404 status code and display "page not found" for any invalid url
provide a link to return to the home page on the 404 page
run the server on port 3000*/

const http = require("http");

const server = http.createServer((req, res) => {

    console.log("Request URL:", req.url);
    console.log("Request Method:", req.method);

    // Status code and headers
    res.writeHead(200, {
        "Content-Type": "text/plain",
        "X-Student": "Ayush"
    });

    res.end("Hello World");
});

server.listen(3000, () => {
    console.log("Server started");
    console.log("Open http://localhost:3000");
});