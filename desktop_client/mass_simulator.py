import asyncio
import websockets
import json
import random
import time

first_names = ["Aarav", "Priya","Ayan","Rohan", "Ananya", "Vikram", "Neha", "Rahul", "Aditi", "Himanshu", "Ishaan","Meera", "Karan", "Sanya", "Aditya", "Riya", "Arjun", "Sakshi", "Kabir", "Isha", "Devansh"]
last_names = ["Sharma", "Verma", "Gupta", "Singh", "Kumar", "Patel", "Reddy", "Joshi", "Raitani", "Chopra", "Mehta", "Kapoor", "Bhatia", "Malhotra", "Chawla", "Agarwal", "Saxena", "Nair", "Bose", "Chatterjee"]

# Generate 500 students, and permanently assign 15% of them as hardcore cheaters
STUDENTS = [
    {
        "id": f"AKTU_24{i:03d}", 
        "name": f"{random.choice(first_names)} {random.choice(last_names)}",
        "is_cheater": random.random() < 0.15 
    } for i in range(1, 501)
]

async def stream_hardware_telemetry(student):
    uri = f"ws://localhost:8000/ws/student/{student['id']}"
    try:
        async with websockets.connect(uri) as websocket:
            suspicious_keys = ["Ctrl+C", "Ctrl+V", "Alt+Tab", "Windows Key", "PrtScn", "Esc"]
            normal_keys = ["Enter", "Space", "Backspace", "a", "e", "i", "o", "u"]
            
            # If they are a designated cheater, they generate massive risk scores
            is_cheating = student["is_cheater"]
            
            telemetry = {
                "student_id": student["id"],
                "student_name": student["name"],
                "timestamp": time.time(),
                "alt_tab_count": random.randint(15, 30) if is_cheating else random.randint(0, 2),
                "copy_paste_count": random.randint(8, 20) if is_cheating else 0,
                "last_keystroke": random.choice(suspicious_keys) if is_cheating else random.choice(normal_keys),
                "usb_detected": is_cheating and random.choice([True, False]),
                "mic_active": is_cheating and random.choice([True, False])
            }
            
            await websocket.send(json.dumps(telemetry))
            print(f"Streamed: {student['id']} | Key: {telemetry['last_keystroke']} | Mic: {telemetry['mic_active']}")
    except Exception:
        pass 

async def main():
    print("[+] KAVACH Persistent Hardware Engine Initialized.")
    print("[+] High-Risk Targets Locked. Commencing live data flood...\n")
    while True:
        tasks = []
        active_batch = random.sample(STUDENTS, 25)
        for student in active_batch:
            tasks.append(stream_hardware_telemetry(student))
        await asyncio.gather(*tasks)
        await asyncio.sleep(1)

if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n[!] Engine stopped.")