import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest

class KavachMLEngine:
    def __init__(self):
        self.model = IsolationForest(contamination=0.15, random_state=42)
        self._train_baseline_model()

    def _train_baseline_model(self):
        """Generates synthetic training data and fits the Isolation Forest."""
        np.random.seed(42)
        
        # 400 Normal exam behavior samples
        normal_data = np.column_stack([
            np.random.normal(45, 10, 400),    # Typing WPM (~45)
            np.random.normal(150, 40, 400),   # Mouse distance
            np.random.normal(2, 1, 400),      # Idle time (sec)
            np.random.poisson(0.5, 400),      # Alt+Tabs (very low)
            np.random.poisson(0.2, 400)       # Copy Paste (very low)
        ])

        # 100 Suspicious/Cheating samples
        anomaly_data = np.column_stack([
            np.random.normal(85, 20, 100),    # Rapid unnatural typing
            np.random.normal(400, 100, 100),  # Heavy mouse movement
            np.random.normal(15, 5, 100),     # Long idle gaps
            np.random.poisson(6, 100),        # Frequent Alt+Tabs
            np.random.poisson(4, 100)         # Frequent Copy Paste
        ])

        X = np.vstack([normal_data, anomaly_data])
        X = np.clip(X, 0, None) 
        self.model.fit(X)

    def predict_risk(self, telemetry: dict) -> dict:
        """Evaluates incoming student telemetry metrics."""
        features = np.array([[
            telemetry.get("typing_speed", 40),
            telemetry.get("mouse_distance", 100),
            telemetry.get("idle_time", 0),
            telemetry.get("alt_tab_count", 0),
            telemetry.get("copy_paste_count", 0)
        ]])

        raw_score = self.model.decision_function(features)[0]
        risk_score = int(np.clip((0.25 - raw_score) * 120, 0, 100))

        reasons = []
        if telemetry.get("alt_tab_count", 0) >= 3:
            reasons.append("High Alt+Tab / Window Switched")
        if telemetry.get("copy_paste_count", 0) >= 2:
            reasons.append("Frequent Copy/Paste detected")
        if telemetry.get("idle_time", 0) > 10:
            reasons.append("Extended inactivity/idle time")
        if telemetry.get("unauthorized_app_detected", False):
            reasons.append("Forbidden app active (TeamViewer/OBS/AnyDesk)")

        if not reasons and risk_score < 30:
            reasons.append("Normal behavior")

        return {
            "risk_score": risk_score,
            "status": "DANGER" if risk_score >= 70 else ("WARNING" if risk_score >= 40 else "SAFE"),
            "reasons": reasons
        }

ml_engine = KavachMLEngine()