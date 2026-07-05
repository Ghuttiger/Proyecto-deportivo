import express from 'express';
import cors from 'cors';
import dotenv from "dotenv";

const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cors());
dotenv.config();

// SDK de Mercado Pago
import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';
// Agrega credenciales
console.log("CREDENCIALES:");
console.log(process.env.MP_ACCESS_TOKEN);
console.log(process.env.MP_PUBLIC_KEY);
const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });

app.get("/ping", (req, res) => {
    res.send("pong");
});

app.get("/public-key", (req, res) => {
    res.json({
        publicKey: process.env.MP_PUBLIC_KEY
    });
});

let route = `b2mp4aej25ax.shares.zrok.io`; //Puerto 5500 - página web

app.post("/create-preference", (req, res) => {
    console.log("========== NUEVA PREFERENCIA ==========");
    console.log("BODY:");
    console.dir(req.body, { depth: null });

    console.log("Metadata:");
    console.dir(req.body.metadata, { depth: null });

    console.log("External reference length:");
    console.log(JSON.stringify(req.body.metadata).length);

    console.log("=======================================");

    const preference = new Preference(client);

    preference.create({
        body: {
            items: [
            {
                title: req.body.title,
                quantity: 1,
                unit_price: Number(req.body.unit_price)
            }
            ],
            back_urls: {
                    success: `https://${route}/success.html`,
                    failure: `https://${route}/failure.html`,
                    pending: `https://${route}/pending.html`
            },
            auto_return: "approved",
            metadata: req.body.metadata,
            external_reference: JSON.stringify(req.body.metadata)
        }
    })
    .then((data) => {
        console.log(data);
        res.status(200).json({
            preference_id: data.id,
            preference_url: data.init_point, //.sandbox_init_point
        });
    })
    //.catch(() => {
    //    res.status(500).json({ message: "Error al crear la preferencia" });
    //});
    .catch((error) => {
    console.error("ERROR MP:", error);

    res.status(500).json({
        message: "Error al crear la preferencia",
        error: error.message
    });
});
});

app.get("/verify-payment/:paymentId", async (req, res) => {
    try {
        const payment = new Payment(client);
        const data = await payment.get({ id: req.params.paymentId });

        res.json({
            approved: data.status === 'approved',
            metadata: data.metadata
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error al verificar el pago" });
    }
});

app.listen(8080, () => {
    console.log("Server is running on port 8080");
});