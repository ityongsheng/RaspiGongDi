from app import create_app, db
from app.models.device import Device
from app.models.model_version import ModelVersion

app = create_app()


def run_seed() -> None:
    with app.app_context():
        db.create_all()

        if Device.query.count() == 0:
            db.session.add(
                Device(
                    name="RPI-CAM-01",
                    location="A区塔吊口",
                    stream_url="http://raspberrypi.local:8080/?action=stream",
                    protocol="mjpeg",
                    is_active=True,
                )
            )

        if ModelVersion.query.count() == 0:
            db.session.add(
                ModelVersion(
                    version_name="yolov8-ppe-v1",
                    model_path="/app/weights/best.pt",
                    confidence=0.35,
                    is_active=True,
                )
            )
        db.session.commit()


if __name__ == "__main__":
    run_seed()
