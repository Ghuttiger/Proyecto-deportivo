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
const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });

app.get("/ping", (req, res) => {
    res.send("pong");
});

app.get("/public-key", (req, res) => {
    res.json({
        publicKey: process.env.MP_PUBLIC_KEY
    });
});

app.post("/create-preference", (req, res) => {
    const preference = new Preference(client);

    preference.create({
        body: {
            items: [
            {
                title: req.body.title,
                quantity: Number(req.body.quantity),
                unit_price: Number(req.body.unit_price)
            }
            ],
            back_urls: {
                    success: 'https://znli26x11rlr.shares.zrok.io/success.html',
                    failure: 'https://znli26x11rlr.shares.zrok.io/failure.html',
                    pending: 'https://znli26x11rlr.shares.zrok.io/pending.html'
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
            preference_url: data.init_point,
        });
    })
    .catch(() => {
        res.status(500).json({ message: "Error al crear la preferencia" });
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