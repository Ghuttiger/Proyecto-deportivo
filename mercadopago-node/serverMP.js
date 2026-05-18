import express from 'express';
import cors from 'cors';
import dotenv from "dotenv";

const app = express();

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(cors());
dotenv.config();

// SDK de Mercado Pago
import { MercadoPagoConfig, Preference } from 'mercadopago';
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

//Route to create a preference mp
app.post("/create-preference", (req, res) => {
    const preference = new Preference(client);

    preference.create({
    body: {
        items: [
        {
            //title: "Hola mundo",
            //quantity: 1,
            //unit_price: 10
            title: req.body.title, //Nombre de la clase 
            quantity: Number(req.body.quantity), //Cantidad de clases
            unit_price: Number(req.body.unit_price) //Precio de la clase
        }
        ],
        back_urls: { //retorno de la url dependiendo del estado del pago
            success: "http://localhost:3000/success.html",
            failure: "http://localhost:3000/failure.html",
            pending: "http://localhost:3000/pending.html"
        },
        auto_return: "approved",
    }
    })
    .then((data) => {
        console.log(data);
        //Objeto data contiene información de la preferencia creada
        res.status(200).json({
        preference_id: data.id, // ID de la preferencia creada
        preference_url: data.init_point, // URL para redirigir al usuario a la página de pago
        });
    })
    .catch(() => {
        res.status(500).json({ message: "Error al crear la preferencia" });
    });
});

app.listen(8080, () => {
    console.log("Server is running on port 8080");
});