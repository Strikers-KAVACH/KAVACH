import asyncio
import websockets
import json
import random
import time

STUDENT_ID = "STU_109"
STUDENT_NAME = "Aarav Sharma"

async def stream_telemetry():
    uri = f"ws://localhost:8000/ws/student/{STUDENT_ID}"
    print(f"Connecting to KAVACH backend as {STUDENT_NAME}...")

    async with websockets.connect(uri) as websocket:
        print("Connected! Streaming live behavioral metrics...")
        
        step = 0
        while True:
            step += 1
            # Simulate shifting from normal behavior to cheating behavior after 5 iterations
            is_suspicious = step > 5 and random.random() > 0.3

            telemetry = {
                "student_id": STUDENT_ID,
                "student_name": STUDENT_NAME,
                "timestamp": time.time(),
                "typing_speed": random.randint(70, 110) if is_suspicious else random.randint(35, 55),
                "mouse_distance": random.randint(300, 600) if is_suspicious else random.randint(100, 200),
                "idle_time": random.randint(8, 20) if is_suspicious else random.randint(0, 3),
                "alt_tab_count": random.randint(3, 8) if is_suspicious else random.randint(0, 1),
                "copy_paste_count": random.randint(2, 5) if is_suspicious else 0,
                "unauthorized_app_detected": is_suspicious and random.choice([True, False])
            }

            await websocket.send(json.dumps(telemetry))
            print(f"[{step}] Sent Telemetry | AltTabs: {telemetry['alt_tab_count']} | CopyPaste: {telemetry['copy_paste_count']}")
            await asyncio.sleep(2.5)

if __name__ == "__main__":
    try:
        asyncio.run(stream_telemetry())
    except KeyboardInterrupt:
        print("\nAgent stopped.")