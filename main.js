const startBtn = document.getElementById("start");
const levelText = document.getElementById("level");
const image = document.getElementById("statusImage");
const alarm = document.getElementById("alarm");

const loudLevels = [
	{ img: "assets/quiet.png", loud: 0 },
	{ img: "assets/loud_1.png", loud: 15 },
	{ img: "assets/loud_2.png", loud: 25 },
	{ img: "assets/loud_3.png", loud: 45 },
	{ img: "assets/loud_4.png", loud: 60, alarm: "assets/alarm.mp3" },
];

let alarmPlaying = false;

startBtn.onclick = async () => {
	const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

	const audioContext = new AudioContext();
	const source = audioContext.createMediaStreamSource(stream);
	const analyser = audioContext.createAnalyser();

	analyser.fftSize = 256;
	source.connect(analyser);

	const dataArray = new Uint8Array(analyser.frequencyBinCount);

	function update() {
		analyser.getByteFrequencyData(dataArray);

		let sum = 0;
		for (let i = 0; i < dataArray.length; i++) {
			sum += dataArray[i];
		}

		let volume = Math.round(sum / dataArray.length);
		levelText.textContent = "Уровень шума: " + volume;

		// Найти подходящий уровень по громкости
		let currentLevel = loudLevels[0];
		for (let i = 0; i < loudLevels.length; i++) {
			if (volume >= loudLevels[i].loud) {
				currentLevel = loudLevels[i];
			} else {
				break;
			}
		}

		// Поменять картинку
		image.src = currentLevel.img;

		// Звук включается только если у уровня есть alarm и звук еще не играет
		if (currentLevel.alarm) {
			if (!alarmPlaying) {
				alarm.src = currentLevel.alarm;
				alarm.play();
				alarmPlaying = true;
			}
		} else {
			// Остановить звук, если звук не нужен
			if (alarmPlaying) {
				alarm.pause();
				alarm.currentTime = 0;
				alarmPlaying = false;
			}
		}

		requestAnimationFrame(update);
	}

	update();
};
