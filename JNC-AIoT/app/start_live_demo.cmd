@echo off
setlocal
pushd "%~dp0.."
if errorlevel 1 exit /b 1
if not exist ".venv\Scripts\python.exe" (
    echo The JNC-AIoT Python environment is missing. Open app\README.md for setup.
    popd
    pause
    exit /b 1
)
echo Leave this window running. Open app\finals_demo.html after Streamlit is ready.
".venv\Scripts\python.exe" app/start_live_demo.py
set "demo_exit_code=%ERRORLEVEL%"
popd
if not "%demo_exit_code%"=="0" pause
exit /b %demo_exit_code%
