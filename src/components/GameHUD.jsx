import { Camera, RotateCcw, List, Pause } from "lucide-react";
import { courses } from "../courses";
import useGameStore from "../store/useGameStore";
import ShotPowerMeter from "./ShotPowerMeter";

const secondaryButton = "flex w-full items-center justify-center gap-2 rounded-lg border border-[#6e9d7c] bg-[#304c3d] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#40654e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#67efb4]";
const sliderClass = "my-3 block w-full cursor-pointer accent-[#a3ff12] disabled:cursor-not-allowed disabled:opacity-50";

function SpinControls() {
    const topSpin = useGameStore((s) => s.topSpin);
    const sideSpin = useGameStore((s) => s.sideSpin);
    const setTopSpin = useGameStore((s) => s.setTopSpin);
    const setSideSpin = useGameStore((s) => s.setSideSpin);
    const resetSpin = useGameStore((s) => s.resetSpin);

    return (
        <div className="mt-5 border-t border-white/20 pt-4">
            <h3 className="mb-3 text-base font-bold text-[#a3ff12]">Ball Spin</h3>

            <label htmlFor="top-spin" className="flex justify-between gap-2 text-xs text-[#c5d6cc]">
                <span>Topspin / Backspin</span>
                <span className="font-semibold text-white">{Math.round(topSpin * 100)}%</span>
            </label>

            <input
                id="top-spin"
                type="range"
                min="-1"
                max="1"
                step="0.1"
                value={topSpin}
                onChange={(event) =>
                    setTopSpin(Number(event.target.value))
                }
                className={sliderClass}
            />

            <label htmlFor="side-spin"
                className="flex justify-between gap-2 text-xs text-[#c5d6cc]">
                <span>Side Spin</span>
                <span className="font-semibold text-white">
                    {Math.round(sideSpin * 100)}%
                </span>
            </label>

            <input
                id="side-spin"
                type="range"
                min="-1"
                max="1"
                step="0.1"
                value={sideSpin}
                onChange={(event) =>
                    setSideSpin(Number(event.target.value))
                }
                className={sliderClass}
            />

            <button
                type="button"
                className={secondaryButton}
                onClick={resetSpin}
            >
                <RotateCcw size={16} />
                Reset Spin
            </button>
        </div>
    );
}

function ControlsHelp() {
    const controls = [
        ["Right drag", "Aim"],
        ["Left hold/release", "Shoot"],
        ["Mouse wheel", "Zoom"],
        ["Space", "Shoot"],
        ["R", "Reset ball"],
        ["V", "Toggle camera"],
        ["J", "Jump shot"],
        ["Shift + Left hold/release", "Charged jump shot"],
    ];

    return (
        <div className="mt-5 border-t border-white/20 pt-3">
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#a3ff12]">
                Controls
            </h3>

            <div className="space-y-2">
                {controls.map(([key, action]) => (
                    <div
                        key={key}
                        className="flex items-start justify-between gap-3 text-xs"
                    >
                        <span className="text-[#c5d6cc]">
                            {key}
                        </span>

                        <span className="shrink-0 font-medium text-white">
                            {action}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function GameHUD({ course, courseIndex, paused, handlePause, handleCourseSelection }) {
    const strokes = useGameStore((s) => s.strokes);
    const power = useGameStore((s) => s.power);
    const charging = useGameStore((s) => s.charging);
    const aimAngle = useGameStore((s) => s.aimAngle);
    const cameraMode = useGameStore((s) => s.cameraMode);
    const setPower = useGameStore((s) => s.setPower);
    const toggleCameraMode = useGameStore((s) => s.toggleCameraMode);
    const degrees = ((Math.round((aimAngle * 180) / Math.PI) % 360) + 360) % 360;
    return (
    <aside className={`absolute left-3 top-3 z-10 max-h-[calc(100%-24px)] w-[min(280px,calc(100%-24px))] overflow-y-auto rounded-xl border border-white/20 bg-black/75 p-4 text-white shadow-xl backdrop-blur-md sm:left-5 sm:top-5 sm:w-[300px] sm:p-5 ${paused ? "pointer-events-none" : ""}`}>
        {/* Course information */}
        <h2 className="text-xl font-bold text-[#a3ff12]">
            Mini Golf
        </h2>

        <p className="mt-1 text-xs text-[#c5d6cc]">
            Course {courseIndex + 1} / {courses.length}
        </p>

        <h3 className="mt-4 text-lg font-semibold">
            {course.name}
        </h3>

        <div className="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-white/5 p-3 text-center">
            <div>
                <p className="text-xs text-[#c5d6cc]">Par</p>
                <p className="mt-1 font-bold">{course.par}</p>
            </div>

            <div>
                <p className="text-xs text-[#c5d6cc]">
                    Strokes
                </p>
                <p className="mt-1 font-bold">{strokes}</p>
            </div>

            <div>
                <p className="text-xs text-[#c5d6cc]">Aim</p>
                <p className="mt-1 font-bold">{degrees}°</p>
            </div>
        </div>

        {/* Power */}
        <div className="mt-5">
            <label
                htmlFor="shot-power"
                className="text-xs font-semibold text-[#c5d6cc]"
            >
                Shot Power
            </label>

            <input
                id="shot-power"
                type="range"
                min="0.1"
                max="1"
                step="0.05"
                value={power}
                disabled={charging}
                onChange={(event) =>
                    setPower(Number(event.target.value))
                }
                className={sliderClass}
            />

            <ShotPowerMeter />
        </div>

        {/* Spin */}
        <SpinControls />

        {/* Camera */}
        <button
            type="button"
            className={`${secondaryButton} mt-4`}
            onClick={toggleCameraMode}
        >
            <Camera size={16} />
            {cameraMode === "follow"
                ? "Course Overview"
                : "Follow Ball"}
        </button>

        {/* Controls */}
        <ControlsHelp />

        {/* Pause */}
        <button
            type="button"
            className={`${secondaryButton} mt-5`}
            onClick={handlePause}
        >
            <Pause size={16} />
            Pause / Scorecard
        </button>

        {/* Course selection */}
        <button
            type="button"
            className={`${secondaryButton} mt-5`}
            onClick={handleCourseSelection}
        >
            <List size={16} />
            Course Selection
        </button>

    </aside>
    );
}
