#!/usr/bin/env python3
"""Envia CPU, memória, disco e bateria para a extensão Órbita, no Firefox.

Instalar:  python orbita_computador.py
Remover:   python orbita_computador.py remover

Só lê esses números. Não abre porta de rede e não grava histórico.
O Firefox inicia este programa quando a home abre e o encerra quando ela fecha.
"""
import json
import os
import shutil
import struct
import subprocess
import sys
import threading
import time
from pathlib import Path

NAME = "orbita_computador"
EXTENSION = "orbita@gabe.dev"
FOLDER = Path.home() / ".orbita"
REGISTRY = rf"Software\Mozilla\NativeMessagingHosts\{NAME}"


def manifest_path():
    if sys.platform == "win32":
        return FOLDER / f"{NAME}.json"
    if sys.platform == "darwin":
        base = Path.home() / "Library/Application Support/Mozilla/NativeMessagingHosts"
    else:
        base = Path.home() / ".mozilla/native-messaging-hosts"
    return base / f"{NAME}.json"


def install():
    FOLDER.mkdir(exist_ok=True)
    print("Baixando a biblioteca psutil...")
    result = subprocess.run([sys.executable, "-m", "pip", "install", "--quiet", "--upgrade",
                             "--disable-pip-version-check", "--target", str(FOLDER / "lib"), "psutil"])
    if result.returncode:
        sys.exit("Não consegui instalar o psutil. Confira a internet e se o pip está instalado.")
    script = FOLDER / f"{NAME}.py"
    if Path(__file__).resolve() != script.resolve():
        shutil.copyfile(__file__, script)

    if sys.platform == "win32":
        launcher = FOLDER / f"{NAME}.bat"
        launcher.write_bytes(f'@echo off\r\nchcp 65001 >nul\r\n"{sys.executable}" -u "%~dp0{NAME}.py" --host\r\n'.encode())
    else:
        launcher = FOLDER / f"{NAME}.sh"
        launcher.write_text(f'#!/bin/sh\nexec "{sys.executable}" -u "{script}" --host\n')
        launcher.chmod(0o755)

    target = manifest_path()
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps({
        "name": NAME,
        "description": "Leitor do computador para a extensão Órbita",
        "path": str(launcher),
        "type": "stdio",
        "allowed_extensions": [EXTENSION],
    }, indent=2), encoding="utf-8")
    if sys.platform == "win32":
        import winreg
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, REGISTRY) as key:
            winreg.SetValueEx(key, "", 0, winreg.REG_SZ, str(target))
    print("Pronto. Abra uma nova aba no Firefox.")


def remove():
    manifest_path().unlink(missing_ok=True)
    if sys.platform == "win32":
        import winreg
        try:
            winreg.DeleteKey(winreg.HKEY_CURRENT_USER, REGISTRY)
        except FileNotFoundError:
            pass
    shutil.rmtree(FOLDER, ignore_errors=True)
    print("Leitor removido.")


def host():
    sys.path.insert(0, str(FOLDER / "lib"))
    import psutil

    def wait_for_firefox_to_close():
        while sys.stdin.buffer.read(4096):
            pass
        os._exit(0)

    threading.Thread(target=wait_for_firefox_to_close, daemon=True).start()
    disk = Path.home().anchor if sys.platform == "win32" else str(Path.home())
    psutil.cpu_percent()
    time.sleep(0.4)
    while True:
        memory, storage = psutil.virtual_memory(), psutil.disk_usage(disk)
        battery = psutil.sensors_battery() if hasattr(psutil, "sensors_battery") else None
        data = json.dumps({
            "cpu": psutil.cpu_percent(),
            "memUsed": memory.total - memory.available, "memTotal": memory.total,
            "diskFree": storage.free, "diskTotal": storage.total,
            "battery": battery.percent if battery else None,
            "charging": bool(battery and battery.power_plugged),
        }).encode()
        try:
            sys.stdout.buffer.write(struct.pack("=I", len(data)) + data)
            sys.stdout.buffer.flush()
        except OSError:
            return
        time.sleep(2)


if __name__ == "__main__":
    if "--host" in sys.argv:
        host()
    elif "remover" in sys.argv:
        remove()
    else:
        install()
