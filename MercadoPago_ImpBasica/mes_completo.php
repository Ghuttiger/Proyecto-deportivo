<?php

namespace Examples\Preference;

//echo "POST:\n";
//var_dump($_POST);

//echo "\nclasesMes:\n";
//var_dump($_POST['clasesMes']);

//echo "\nConvertido a int:\n";
//var_dump((int)$_POST['clasesMes']);

$codigo = $_POST['codigo'];
$titulo = $_POST['titulo'];
$descripcion = $_POST['descripcion'];
$precio = $_POST['precio'];
$horario = $_POST['horario'];
$profesor = $_POST['profesor'];
$clasesMes = $_POST['clasesMes'];

echo "clasesMes: " . $clasesMes;

date_default_timezone_set('America/Argentina/Buenos_Aires');
$date = date("Y-m-d H:i:s") . "\n"; 
// Formato apropiado: "2022-03-12T12:58:41.425-04:00"

// Step 1: Require the Composer library
require_once __DIR__ . '/vendor/autoload.php';

use MercadoPago\Client\Common\RequestOptions;
use MercadoPago\Client\Preference\PreferenceClient;
use MercadoPago\Exceptions\MPApiException;
use MercadoPago\MercadoPagoConfig;

// Step 2: Set the production or sandbox access token
MercadoPagoConfig::setAccessToken("APP_USR-4393261345211681-050918-35d33dabbf77513c2d3f26040e1f566d-3387806983");

// Step 2.1 (optional): Define the runtime environment // LOCAL o SERVER (No se cual más jeje)
MercadoPagoConfig::setRuntimeEnviroment(MercadoPagoConfig::SERVER);

function generate_uuidv4() {
    $data = random_bytes(16);
    $data[6] = chr(ord($data[6]) & 0x0f | 0x40); // versión 4
    $data[8] = chr(ord($data[8]) & 0x3f | 0x80); // variante RFC 4122
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
}

$my_idempotency_key = generate_uuidv4(); 
echo "IdemKEY: " . $my_idempotency_key . "\n";

// Step 3: Initialize the API client
$client = new PreferenceClient();

try {
    // Step 4: Create the request array
    
    $request = [
        //"back_urls" => [
        //    "success" => "http://www.mercadopago.com/success",
        //    "pending" => "http://www.mercadopago.com/pending",
        //    "failure" => "http://www.mercadopago.com/failure"
        //],
        //"notification_url" => "https://webhook.site/your-dummy-url",
        //"payer" => [
        //    "name" => "Benito",
        //    "surname" => "Pruebas",
        //    "email" => "gabignacio14498@gmail.com"
        //],
        "items" => [
            [
                "id" => $codigo,
                "title" => $titulo,
                "unit_price" => (float)$precio,
                "quantity" => (int)$clasesMes,
                "currency_id" => "ARS",
                "description" => $descripcion,
                "date_created" => $date
            ]
        ]//,
        //"statement_descriptor" => "Web Atletico",
        //"external_reference" => "CDP001",
        //"payment_methods" => [
        //    "excluded_payment_methods" => [
        //        ["id" => ""]
        //    ],
        //    "excluded_payment_types" => [
        //        ["id" => ""]
        //    ]
        //]
    ];
    
    
    // Step 5: Create the request options, setting X-Idempotency-Key
    $request_options = new RequestOptions();
    //$request_options = ["custom_headers" => ["x-idempotency-key" => $my_idempotency_key]];
    $request_options->setCustomHeaders(["X-Idempotency-Key: " . $my_idempotency_key]);
    
    // Step 6: Make the request
    echo "HOLA1";
    $preference = $client->create($request, $request_options);
    echo "Preference ID: " . $preference->id;
    echo "HOLA2";

    // Step 7: Handle exceptions
} catch (MPApiException $e) {
    echo "Status code: " . $e->getApiResponse()->getStatusCode() . "\n";
    echo "Content: ";
    var_dump($e->getApiResponse()->getContent());
    echo "\n";
} catch (\Exception $e) {
    echo $e->getMessage();
}

?>

<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reserva</title>
    <script src="https://sdk.mercadopago.com/js/v2"></script>
</head>

<body>  
    <div id="wallet_container"></div>
    <script>
        const mp = new MercadoPago('APP_USR-d72813a6-4472-4758-b266-fa565a421bd4', { //Public key creo
            locale: 'es-AR'
        });

        const bricksBuilder = mp.bricks();

        bricksBuilder.create("wallet", "wallet_container", {
            initialization: {
                preferenceId: "<?php echo $preference->id; ?>"
            },
            customization: {
                texts: {
                    valueProp: 'smart_option'
                }
            }
        });
    </script>
</body>
</html>