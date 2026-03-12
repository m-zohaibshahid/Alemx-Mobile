import React, { useEffect, useState, useRef } from "react";
import { View, Text, Button, Dimensions, Animated, Easing } from "react-native";
import Sound from "react-native-sound";
import Svg, { Rect, Line } from "react-native-svg";

const screenWidth = Dimensions.get("window").width;
const waveformHeight = 100;

export default function AudioWavePlayer({ url }) {
    const [player, setPlayer] = useState(null);
    const [duration, setDuration] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [waveformData, setWaveformData] = useState([]);

    const waveformWidth = screenWidth - 40;

    const playhead = useRef(new Animated.Value(0)).current;
    const intervalRef = useRef(null);

    useEffect(() => {
        if (!url) return;


        const sound = new Sound(url, "", (err) => {
            if (!err) {
                setDuration(sound.getDuration());
                setPlayer(sound);

                // Simulated waveform for demo
                const bars = 100;
                const data = Array.from({ length: bars }, () => Math.random() * waveformHeight);
                setWaveformData(data);
            }
        });

        return () => {
            sound.release();
            if (intervalRef.current) clearInterval(intervalRef.current);
        };


    }, [url]);

    const togglePlay = () => {
        if (!player) return;
        if (isPlaying) {
            player.pause();
            setIsPlaying(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
        } else {
            player.play((success) => {
                if (success) {
                    setIsPlaying(false);
                    playhead.setValue(0);
                }
            });
            setIsPlaying(true);
            animatePlayhead();
        }
    };

    const animatePlayhead = () => {
        playhead.setValue(0);
        intervalRef.current = setInterval(() => {
            if (!player) return;
            player.getCurrentTime((seconds) => {
                const x = (seconds / duration) * waveformWidth;
                playhead.setValue(x);
            });
        }, 50);
    };

    const renderWaveform = () => {
        const bars = waveformData.length;
        return waveformData.map((h, i) => (
            <Rect
                key={i}
                x={(i / bars) * waveformWidth}
                y={waveformHeight - h}
                width={waveformWidth / bars}
                height={h}
                fill="#888"
            />
        ));
    };

    return (
        <View style={{ padding: 20 }}> <Text>Duration: {duration.toFixed(2)}s</Text>


            <Svg height={waveformHeight} width={waveformWidth} style={{ backgroundColor: "#eee", marginVertical: 20 }}>
                {renderWaveform()}
                <AnimatedLine x={playhead} height={waveformHeight} />
            </Svg>

            <Button title={isPlaying ? "Pause" : "Play"} onPress={togglePlay} />
        </View>


    );
}

// Separate component for animated playhead
function AnimatedLine({ x, height }) {
    return <Animated.View style={{ position: "absolute", left: x, width: 2, height, backgroundColor: "#1fb28a" }} />;
}
