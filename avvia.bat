@echo off
setlocal
set "ENV=%LOCALAPPDATA%\GazpariumApp"
if exist "%ENV%\pronto" goto avvia

echo Primo avvio: preparo Gazparium, ci vuole qualche minuto...
set "PY=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"
for /f "delims=" %%i in ('py -3.12 -c "import sys;print(sys.executable)" 2^>nul') do set "PY=%%i"
if not exist "%PY%" winget install -e --id Python.Python.3.12 --scope user --accept-package-agreements --accept-source-agreements
if not exist "%PY%" goto errore
"%PY%" -m venv "%ENV%" || goto errore
"%ENV%\Scripts\python.exe" -m pip install pywebview || goto errore
type nul > "%ENV%\pronto"

:avvia
rem tutto su una riga: l'aggiornamento puo' riscrivere questo file mentre e' in esecuzione
"%ENV%\Scripts\python.exe" "%~dp0aggiorna.py" & start "" "%ENV%\Scripts\pythonw.exe" "%~dp0wallpaper_html.py" & exit /b

:errore
echo.
echo Qualcosa non ha funzionato. Controlla la connessione a Internet e riprova.
pause
