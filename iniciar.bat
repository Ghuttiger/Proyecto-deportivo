:: Abrir json-server
@echo off
echo Iniciando servidores...

:: Abrir json-server
:: Compu Gonza:
:: start cmd /k "title JSON-SERVER && cd /d C:\Users\gonza\OneDrive\Desktop\facu\ing2\proyecto && json-server --host 0.0.0.0 --port 3000 --watch db.json"
:: Compu Godo:
start cmd /k "title JSON-SERVER && cd /d C:\Users\User\Desktop\Facu\IS2\Git\Proyecto-deportivo && json-server --host 0.0.0.0 --port 3000 --watch db.json"

:: Abrir zrok
:: Compu Gonza:
:: wt new-tab --title "ZROK3000" cmd /k "cd /d C:\Users\gonza\Downloads && .\zrok2.exe share public localhost:3000" ; new-tab --title "ZROK8080" cmd /k "cd /d C:\Users\gonza\Downloads && .\zrok2.exe share public localhost:8080" ; new-tab --title "ZROK5500" cmd /k "cd /d C:\Users\gonza\Downloads && .\zrok2.exe share public localhost:5500"
:: Compu Godo:
wt new-tab --title "ZROK3000" cmd /k "cd /d C:\Users\User\Desktop\Facu\IS2\Git\Proyecto-deportivo && .\zrok2.exe share public localhost:3000" ; new-tab --title "ZROK8080" cmd /k "cd /d C:\Users\User\Desktop\Facu\IS2\Git\Proyecto-deportivo && .\zrok2.exe share public localhost:8080" ; new-tab --title "ZROK5500" cmd /k "cd /d C:\Users\User\Desktop\Facu\IS2\Git\Proyecto-deportivo && .\zrok2.exe share public localhost:5500"

echo Servidores iniciados!