import sha256 from "sha256"
import fs from "fs"

/*
Blockchain choose your own adventure
Author: Alec Szczechowicz
Date: 4/12/2026
Class: CSC3100-001
*/

//variable that holds the location of the chain file so we can save to it and load from it.
const CHAIN_FILE = "./chain.json";


//Creating the chain the way we did in class. This is the starting block.
const objHippoChain = {
    chain: [
        {
        index: 0,
        time: Date.now(),
        transaction: {},
        nonce: 0,
        hash: "000hash",
        previousHash: "000prevhash"
        },
    ],

    //Load the chain json file if it exists but if it doesn't it starts with a new chain with the block that we created.
    loadChain: () => {
        if (fs.existsSync(CHAIN_FILE)) {
            const data = fs.readFileSync(CHAIN_FILE, "utf-8");
            objHippoChain.chain = JSON.parse(data);
            console.log(`The chain has loaded from the chain file ${CHAIN_FILE} ${objHippoChain.length} blocks.`)
        }
        else {
            console.log("No chain file found starting a new one.")
            objHippoChain.saveChain();
        }
    },

    //Save the current chain to the CHIAN_FILE on the drive
    saveChain: () => {
        fs.writeFileSync(CHAIN_FILE, JSON.stringify(objHippoChain.chain, null, 2));
    },

    //Returning the last block in the chain by the total length of the array minus one to grab the last index 
    getLastBlock: () => {
        return objHippoChain.chain[objHippoChain.chain.length - 1];
    },

    //Checking to see if the hash exists anywhere in the chain and if it does it returns true if its a duplicate and false if its a new one. 
    hashExists: (strHash) => {
        return objHippoChain.chain.some(block => block.hash === strHash);
    },

    //Funtion that checks the hashes of the blocks data with an incrementing intNonce (number used once)
    generateHash: (strPreviousHash, datStartTime, objNewTransaction) => {
        let strLocalHash = "";
        let intNonce = 0;
        while (strLocalHash.substring(0, 3) !== "000") {
            intNonce++;
            strLocalHash = sha256(`${strPreviousHash}${datStartTime}${JSON.stringify(objNewTransaction)}${intNonce}`);
        }

        return  {strLocalHash, intNonce};
    },

    //Function to add to the chain by bundling all the event data into an object and checks for potential duplicates
    createNewBlock: (eventType, cropType, quantity, unit, location, notes) => {
        const objNewTransaction = {
            eventType,
            cropType,
            quantity,
            unit,
            location,
            notes
        };

        const datInitTime = Date.now();
        const prevBlock = objHippoChain.getLastBlock();
        const newCoinHash = objHippoChain.generateHash(prevBlock.hash, datInitTime, objNewTransaction);

        if (objHippoChain.hashExists(newCoinHash.strLocalHash)) {
            console.log("Duplicate hash has been detected. Block will not be added.");
            return {success: false, message: "Dupicate has has been detected. Block will not be added."};
        }

        const newBlock = {
            index: prevBlock.index + 1,
            time: datInitTime,
            transaction: objNewTransaction,
            nonce: newCoinHash.intNonce,
            hash: newCoinHash.strLocalHash,
            previousHash: prevBlock.hash

        };

        objHippoChain.chain.push(newBlock);
        objHippoChain.saveChain();
        return {success: true, block: newBlock};

    },

    //We just want to print out the whole chain to the console to make sure it works.
    printChain: () => {
        console.log(objHippoChain.chain)
    },

};

//Makes the objHippoChain available to other files that way we can use it in server.js
export {objHippoChain};

