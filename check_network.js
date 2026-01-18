const { Web3 } = require('web3');
const fs = require('fs');

const web3 = new Web3('http://127.0.0.1:8546');

async function check() {
    try {
        const id = await web3.eth.net.getId();
        console.log("Running Blockchain Network ID:", id);

        const artifactPath = 'frontend/src/contracts/GreenNFTFactory.json';
        if (fs.existsSync(artifactPath)) {
            const data = JSON.parse(fs.readFileSync(artifactPath));
            console.log("Artifact keys:", Object.keys(data.networks));

            if (data.networks[id.toString()]) {
                console.log("MATCH FOUND!");
            } else {
                console.log("MISMATCH! The running chain ID is NOT in the artifacts.");
                console.log("Expected one of:", Object.keys(data.networks).join(", "));
                console.log("But got:", id.toString());
            }
        } else {
            console.log("Artifact file not found.");
        }
    } catch (e) {
        console.log("Error checking network:", e);
    }
}

check();
