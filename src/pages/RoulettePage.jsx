import { Wheel } from "react-custom-roulette-r19";
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import confetti from "canvas-confetti";

function Roulette() {
    const location = useLocation();
    const navigate = useNavigate();

    const ranking = location.state?.ranking || [];

    const [mode, setMode] = useState(
        ranking.length > 0 ? "recommend" : "manual"
    );

    const [input, setInput] = useState("");
    const [manualFoods, setManualFoods] = useState([]);

    const [mustSpin, setMustSpin] = useState(false);
    const [prizeNumber, setPrizeNumber] = useState(0);

    // 당첨 결과
    const [winner, setWinner] = useState(null);

    // 추천 음식 상위 6개
    const [recommendData, setRecommendData] = useState(
        ranking.slice(0, 6).map((food) => ({
            option: food.name,
            id: food.id,
            image: food.image
        }))
    );

    // 직접 입력한 음식
    const manualData = manualFoods.map((food) => ({
        option: food
    }));

    const data =
        mode === "recommend" ? recommendData : manualData;

    // 룰렛 색상
    const wheelColors = [
        "#F87171",
        "#FDE2C5",
        "#FBBF78",
        "#FBCFD5",
        "#FDAA91",
        "#FFF0D5"
    ];

    // 모드 변경
    const handleModeChange = (nextMode) => {
        if (mustSpin) return;

        setMode(nextMode);
        setPrizeNumber(0);
    };

    // 직접 입력
    const handleAddFood = () => {
        const name = input.trim();

        if (!name || mustSpin) return;

        if (manualFoods.includes(name)) {
            alert("이미 추가된 메뉴입니다.");
            return;
        }

        setManualFoods((prev) => [...prev, name]);
        setInput("");
        setPrizeNumber(0);
    };

    // 룰렛 돌리기
    const handleSpinClick = () => {
        if (mustSpin || data.length < 2) return;

        const randomIndex = Math.floor(
            Math.random() * data.length
        );

        setWinner(null);
        setPrizeNumber(randomIndex);
        setMustSpin(true);
    };

    // 룰렛 정지
    const handleStopSpinning = () => {
        setMustSpin(false);

        const selectedFood = data[prizeNumber];

        if (!selectedFood) return;

        setWinner(selectedFood);

        // 꽃가루 효과
        confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
            colors: [
                "#EF4444",
                "#FCA5A5",
                "#FBBF24",
                "#FDBA74"
            ],
            disableForReducedMotion: true,
            zIndex: 9999
        });
    };

    // 직접 입력 메뉴 삭제
    const handleDeleteManual = (target) => {
        if (mustSpin) return;

        setManualFoods((prev) =>
            prev.filter((food) => food !== target)
        );

        setPrizeNumber(0);
    };

    // 추천 메뉴 삭제
    const handleDeleteRecommend = (target) => {
        if (mustSpin) return;

        setRecommendData((prev) =>
            prev.filter((food) => food.option !== target)
        );

        setPrizeNumber(0);
    };

    return (
        <main className="min-h-screen bg-[#fffaf7] px-4 py-10">

            <div className="max-w-xl mx-auto">

                {/* 제목 */}
                <div className="text-center mb-8">

                    <div className="inline-flex items-center gap-2
                                    bg-red-100 text-red-500
                                    px-4 py-2 rounded-full
                                    text-xs font-bold tracking-widest mb-4">
                        RANDOM PICK
                    </div>

                    <h1 className="text-3xl sm:text-4xl
                                   font-black text-gray-900 mb-3">
                        오늘의 메뉴 룰렛
                    </h1>

                    <p className="text-sm text-gray-500">
                        원하는 메뉴를 룰렛으로 선택해 보세요.
                    </p>

                </div>


                {/* 모드 선택 */}
                <div className="flex bg-[#f5e8e2]
                                p-1.5 rounded-2xl mb-6">

                    {[
                        { value: "recommend", label: "추천 메뉴" },
                        { value: "manual", label: "직접 입력" }
                    ].map((item) => (

                        <button
                            key={item.value}
                            type="button"
                            disabled={mustSpin}
                            onClick={() =>
                                handleModeChange(item.value)
                            }
                            className={`
                                flex-1 py-3 rounded-xl
                                font-bold text-sm transition-all
                                disabled:cursor-not-allowed
                                ${
                                mode === item.value
                                    ? "bg-white text-red-500 shadow-sm"
                                    : "text-gray-500"
                            }
                            `}
                        >
                            {item.label}
                        </button>

                    ))}

                </div>


                {/* 룰렛 카드 */}
                <section className="bg-white rounded-[32px]
                                    border border-red-100
                                    shadow-xl shadow-red-100/40
                                    p-4 sm:p-8 mb-6">

                    <div className="text-center mb-5">

                        <p className="text-xs font-bold
                                      tracking-widest text-red-400">
                            SPIN THE WHEEL
                        </p>

                        <p className="text-sm text-gray-400 mt-2">
                            오늘의 메뉴는 무엇일까요?
                        </p>

                    </div>

                    {data.length >= 2 ? (
                        <div className="flex justify-center overflow-hidden py-4">
                            <Wheel
                                key={mode}
                                mustStartSpinning={mustSpin}
                                prizeNumber={prizeNumber}
                                data={data.map((food) => ({
                                    option: food.option
                                }))}
                                onStopSpinning={handleStopSpinning}

                                backgroundColors={wheelColors}
                                textColors={["#713f35"]}

                                outerBorderColor="#F5DDD0"
                                outerBorderWidth={6}

                                radiusLineColor="#FFFFFF"
                                radiusLineWidth={3}

                                innerRadius={10}
                                innerBorderColor="#FFFFFF"
                                innerBorderWidth={4}

                                fontSize={16}
                                fontWeight={700}
                                textDistance={60}
                                spinDuration={0.8}
                            />
                        </div>
                    ) : (
                        <div className="aspect-square max-w-[320px]
                    mx-auto rounded-full
                    border-2 border-dashed border-red-200
                    bg-[#fffaf7] flex flex-col
                    items-center justify-center">

                            <span className="text-5xl mb-4">🍽️</span>

                            <p className="text-gray-500 font-bold">
                                메뉴가 부족해요!
                            </p>

                            <p className="text-sm text-gray-400 mt-2">
                                2개 이상의 메뉴를 추가해 주세요.
                            </p>

                        </div>
                    )}


                    {/* 돌리기 버튼 */}
                    <button
                        type="button"
                        onClick={handleSpinClick}
                        disabled={data.length < 2 || mustSpin}
                        className="w-full mt-6 py-3.5
               rounded-lg font-medium
               bg-[#D94E43] text-white
               hover:bg-[#C34439]
               transition-colors
               disabled:opacity-40
               disabled:cursor-not-allowed"
                    >
                        {mustSpin ? "선택 중..." : "룰렛 돌리기"}
                    </button>
                </section>


                {/* 후보 메뉴 */}
                <section className="bg-white rounded-3xl
                                    border border-gray-100
                                    p-5 sm:p-6 shadow-sm">

                    <div className="flex items-center
                                    justify-between mb-5">

                        <h3 className="font-bold text-gray-800">
                            오늘의 후보 메뉴
                        </h3>

                        <span className="bg-red-50 text-red-400
                                         text-xs font-bold
                                         px-3 py-1 rounded-full">
                            {data.length}개 메뉴
                        </span>

                    </div>


                    {/* 직접 입력창 */}
                    {mode === "manual" && (

                        <div className="flex gap-2 mb-5">

                            <input
                                value={input}
                                disabled={mustSpin}
                                onChange={(e) =>
                                    setInput(e.target.value)
                                }
                                onKeyDown={(e) => {
                                    if (
                                        e.key === "Enter" &&
                                        !e.nativeEvent.isComposing
                                    ) {
                                        handleAddFood();
                                    }
                                }}
                                placeholder="먹고 싶은 메뉴 입력"
                                className="flex-1 min-w-0
                                           px-4 py-3
                                           bg-gray-50
                                           border border-gray-200
                                           rounded-xl outline-none
                                           focus:border-red-400
                                           focus:ring-2 focus:ring-red-100"
                            />

                            <button
                                type="button"
                                disabled={mustSpin}
                                onClick={handleAddFood}
                                className="px-5 py-3
                                           bg-red-500 text-white
                                           rounded-xl font-bold
                                           disabled:opacity-40"
                            >
                                추가
                            </button>

                        </div>

                    )}


                    {/* 메뉴 목록 */}
                    <div className="flex flex-wrap gap-2">

                        {data.map((food, index) => (

                            <div
                                key={food.option}
                                style={{
                                    backgroundColor:
                                        wheelColors[
                                        index % wheelColors.length
                                            ] + "55"
                                }}
                                className="flex items-center gap-3
                                           px-4 py-2.5 rounded-full
                                           text-[#713f35]"
                            >

                                <span className="text-sm font-semibold">
                                    {food.option}
                                </span>

                                <button
                                    type="button"
                                    disabled={mustSpin}
                                    aria-label={`${food.option} 삭제`}
                                    onClick={() =>
                                        mode === "recommend"
                                            ? handleDeleteRecommend(
                                                food.option
                                            )
                                            : handleDeleteManual(
                                                food.option
                                            )
                                    }
                                    className="text-lg leading-none
                                               opacity-50
                                               hover:opacity-100
                                               disabled:cursor-not-allowed"
                                >
                                    ×
                                </button>

                            </div>

                        ))}

                    </div>

                    {data.length === 0 && (

                        <p className="text-sm text-gray-400
                                      text-center py-6">
                            {mode === "recommend"
                                ? "추천받은 메뉴가 없어요."
                                : "먹고 싶은 메뉴를 추가해 주세요."}
                        </p>

                    )}

                </section>

                <p className="text-center text-xs
                              text-gray-400 mt-8">
                    GOOD FOOD, GOOD MOOD 🍅
                </p>

            </div>


            {/* 당첨 결과 팝업 */}
            {winner && (

                <div className="fixed inset-0 z-50
                                bg-black/40 backdrop-blur-sm
                                flex items-center justify-center
                                p-5 overflow-y-auto">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="룰렛 당첨 결과"
                        className="relative w-full max-w-sm
                                   max-h-[90vh] overflow-y-auto
                                   bg-white rounded-[32px]
                                   p-7 text-center shadow-2xl"
                    >

                        {/* 닫기 */}
                        <button
                            type="button"
                            aria-label="닫기"
                            onClick={() => setWinner(null)}
                            className="absolute top-4 right-5
                                       text-2xl text-gray-400"
                        >
                            ×
                        </button>

                        <p className="text-xs tracking-widest
                                      font-bold text-red-400 mb-3">
                            ✦ TODAY'S WINNER ✦
                        </p>

                        <h2 className="text-2xl font-black
                                       text-gray-900 mb-5">
                            🎉 오늘은 이거다!
                        </h2>

                        {/* 음식 이미지 */}
                        {winner.image ? (

                            <img
                                src={winner.image}
                                alt={winner.option}
                                className="w-full aspect-square
                                           object-cover rounded-3xl
                                           mb-5"
                            />

                        ) : (

                            <div className="bg-red-50 rounded-3xl
                                            py-10 mb-5 text-7xl">
                                🍽️
                            </div>

                        )}

                        <h3 className="text-3xl font-black
                                       text-gray-900 mb-2">
                            {winner.option}
                        </h3>

                        <p className="text-sm text-gray-400 mb-6">
                            오늘의 메뉴가 결정되었어요!
                        </p>

                        {/* 음식 상세 보기 */}
                        {winner.id != null && (

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(`/foods/${winner.id}`)
                                }
                                className="w-full py-3.5
                                           bg-red-500 text-white
                                           font-bold rounded-xl mb-3
                                           hover:bg-red-600"
                            >
                                음식 상세 보기
                            </button>

                        )}

                        {/* 다시 돌리기 */}
                        <button
                            type="button"
                            onClick={handleSpinClick}
                            className="w-full py-3.5
                                       border border-gray-200
                                       rounded-xl font-bold
                                       text-gray-600
                                       hover:bg-gray-50"
                        >
                            다시 돌리기
                        </button>

                    </div>

                </div>

            )}

        </main>
    );
}

export default Roulette;