// src/components/GolfGame.jsx

import { useEffect, useState } from "react";
import GameCanvas from "./GameCanvas";
import GameHUD from "./GameHUD";

import { courses } from "../courses";
import useGameStore from "../store/useGameStore";


// screens
import MenuScreen from "../screens/MenuScreen";
import CoursePreviewScreen from "../screens/CoursePreviewScreen";
import CourseSelectScreen from "../screens/CourseSelectScreen";
import CourseCompleteScreen from "../screens/CourseCompleteScreen";
import GameCompleteScreen from "../screens/GameCompleteScreen";
import SettingsScreen from "../screens/SettingsScreen";
import PauseScreen from "../screens/PauseScreen";
import AchievementsScreen from "../screens/AchievementsScreen";

const secondaryButton = "flex w-full items-center justify-center gap-2 rounded-lg border border-[#6e9d7c] bg-[#304c3d] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#40654e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67efb4]";

export default function GolfGame() {
    const [screen, setScreen] = useState("menu");
    const [previewIndex, setPreviewIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const courseIndex = useGameStore((s) => s.courseIndex);
    const sessionId = useGameStore((s) => s.sessionId);
    const completed = useGameStore((s) => s.completed);
    const gameComplete = useGameStore((s) => s.gameComplete);

    const nextCourse = useGameStore((s) => s.nextCourse);
    const restartCourse = useGameStore((s) => s.restartCourse);
    const resetGame = useGameStore((s) => s.resetGame);
    const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);

    const course = courses[courseIndex];

    // Completion screen transitions
    useEffect(() => {
        if (screen !== "play") return;

        if (gameComplete) {
            setScreen("gameComplete");
        } else if (completed) {
            setScreen("courseComplete");
        }
    }, [screen, completed, gameComplete]);

    // Pause on escape
    useEffect(() => {
        if (screen !== "play" || paused || completed) return;

        function handleKeyDown(event) {
            if (event.code !== "Escape" || event.repeat) return;

            event.preventDefault();
            setPaused(true);
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [screen, paused, completed]);

    // Keyboard camera toggle
    useEffect(() => {
        if (screen !== "play" || paused || completed) return;

        function handleKeyDown(event) {
            if (event.code !== "KeyV" || event.repeat) return;

            const target = event.target;
            const tag = target?.tagName;

            if (
                tag === "INPUT" ||
                tag === "TEXTAREA" ||
                tag === "SELECT" ||
                target?.isContentEditable
            ) {
                return;
            }

            event.preventDefault();
            toggleCameraMode();
        }

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [screen, paused, completed, toggleCameraMode]);

    function handleNextCourse() {
        nextCourse();
        setScreen("play");
    }

    function handleReplayCourse() {
        restartCourse();
        setScreen("play");
    }

    function handlePlayAgain() {
        resetGame();
        setPreviewIndex(0);
        setScreen("select");
    }

    function handleCourseSelection() {
        setScreen("select");
    }

    function handleMainMenu() {
        setScreen("menu");
    }

    function handlePause() {
        setPaused(true);
    }

    function handleResume() {
        setPaused(false);
    }

    function handleRestartFromPause() {
        setPaused(false);
        restartCourse();
    }

    function handleSelectFromPause() {
        setPaused(false);
        setScreen("select");
    }

    const containerClass = "relative h-full w-full overflow-hidden bg-[#101b16]";

    // Main menu
    if (screen === "menu") {
        return (
            <div className={containerClass}>
                <MenuScreen
                    onPlay={() => setScreen("select")}
                    onSelectCourses={() => setScreen("select")}
                    onAchievements={() => setScreen("achievements")}
                    onSettings={() => setScreen("settings")}
                />
            </div>
        );
    }

    // Achievements
    if (screen === "achievements") {
        return (
            <div className={containerClass}>
                <AchievementsScreen
                    onBack={handleMainMenu}
                />
            </div>
        );
    }

    // Settings
    if (screen === "settings") {
        return (
            <div className={containerClass}>
                <SettingsScreen onBack={handleMainMenu} />
            </div>
        );
    }

    // Course selection
    if (screen === "select") {
        return (
            <div className={containerClass}>
                <CourseSelectScreen
                    onPreview={(index) => {
                        setPreviewIndex(index);
                        setScreen("preview");
                    }}
                    onBack={handleMainMenu}
                />
            </div>
        );
    }

    // Course preview
    if (screen === "preview") {
        return (
            <div className={containerClass}>
                <CoursePreviewScreen
                    courseIndex={previewIndex}
                    onBack={handleCourseSelection}
                    onPlay={() => setScreen("play")}
                />
            </div>
        );
    }

    // Course complete
    if (screen === "courseComplete") {
        return (
            <div className={containerClass}>
                <CourseCompleteScreen
                    onNext={handleNextCourse}
                    onReplay={handleReplayCourse}
                    onSelect={handleCourseSelection}
                    onMenu={handleMainMenu}
                />
            </div>
        );
    }

    // Game complete
    if (screen === "gameComplete") {
        return (
            <div className={containerClass}>
                <GameCompleteScreen
                    onPlayAgain={handlePlayAgain}
                    onReplay={handleReplayCourse}
                    onSelect={handleCourseSelection}
                    onMenu={handleMainMenu}
                />
            </div>
        );
    }

    // Invalid course
    if (!course) {
        return (
            <div className={`${containerClass} flex items-center justify-center p-6`}>
                <div className="w-full max-w-sm rounded-xl border border-[#476c51] bg-[#1d3025] p-6 text-center">
                    <h2 className="mb-5 text-xl font-bold text-white">
                        Course not found
                    </h2>

                    <button
                        type="button"
                        className={secondaryButton}
                        onClick={handleCourseSelection}
                    >
                        Course Selection
                    </button>
                </div>
            </div>
        );
    }

    // Gameplay
    return (
        <div className={containerClass}>

            {!completed && !gameComplete && (
                <GameCanvas course={course} courseIndex={courseIndex} sessionId={sessionId} paused={paused} />
            )}

            {
                !completed && !gameComplete && (
                    <GameHUD course={course} courseIndex={courseIndex} paused={paused} handlePause={handlePause} handleCourseSelection={handleCourseSelection} />
                )
            }

            {
                paused && !completed && !gameComplete && (
                    <PauseScreen
                        onResume={handleResume}
                        onRestart={handleRestartFromPause}
                        onSelect={handleSelectFromPause}
                    />
                )
            }

        </div >
    );
}
