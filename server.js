import express from "express";
import {objHippoChain} from "./blockchain.js";

//standard app set up 
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static("."))

//Start by loading the chain for when the server starts
objHippoChain.loadChain();

//Returns the entire blockchain as a JSON
app.get("/chain", (req, res) => {
    res.json(objHippoChain.chain);
})

// GET block that returns a block by its index and a 404 error message if it can't be found.
app.get("/chain/:index", (req, res) => {
    const index = parseInt(req.params.index)
    const block = objHippoChain.chain[index]
    if (block === undefined) {
        return res.status(404).json({error: `Block at index ${index} could not found.`})

    }
    else {
        res.json(block)
    }
})

//Accepts a new even from the client and validates the event type nad makes sure that its one of the allowed values then create a new block to add it to the chain
app.post("/block", (req, res) => {
    const {eventType, cropType, quantity, unit, location, notes} = req.body

    const validEvents = ["planting", "harvesting", "selling", "sorting"]
    if (!validEvents.includes(eventType)) {
        return res.status(400).json({error: "Missing required fields: cropType, qty, unit, location."})
    }
    const result = objHippoChain.createNewBlock (eventType, cropType, quantity, unit, location, notes)

    if (!result.success) {
        return res.status(409).json({error: result.message})
    }

    else {
        res.status(201).json({message: "Block added successfully", block: result.block})
    }

})

//of course we have to make sure the server starts

app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`)
})

