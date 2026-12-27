import fs from "node:fs/promises";

const jsonPath = "./src/data/foods.json";
const imageDir = "./public/images";

const sleep = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

await fs.mkdir(imageDir, { recursive: true });

const original = await fs.readFile(jsonPath, "utf8");
const foods = JSON.parse(original);

// 기존 백업 덮어쓰기 방지
try {
    await fs.writeFile(`${jsonPath}.backup`, original, {
        flag: "wx"
    });
} catch (error) {
    if (error.code !== "EEXIST") throw error;
}

let success = 0;
let failed = 0;
let skipped = 0;

for (const food of foods) {

    // 이미 다운로드한 음식은 건너뛰기
    if (!food.image.startsWith("http")) {
        console.log(`건너뛰기: ${food.name}`);
        skipped++;
        continue;
    }

    try {
        let response;

        // 최대 3번 시도
        for (let attempt = 0; attempt < 3; attempt++) {

            response = await fetch(food.image, {
                headers: {
                    "User-Agent": "TodaysPick/1.0 (Educational food recommendation project)",
                    "Accept": "image/*"
                }
            });

            if (response.status !== 429) break;

            if (attempt === 2) break;

            const retryAfter = response.headers.get("retry-after");

            const delay = retryAfter
                ? /^\d+$/.test(retryAfter)
                    ? Number(retryAfter) * 1000
                    : Date.parse(retryAfter) - Date.now()
                : 60000;

            const wait = Math.max(
                60000,
                Number.isFinite(delay) ? delay : 60000
            );

            console.log(
                `요청 제한: ${food.name}, ${wait / 1000}초 대기`
            );

            await response.body?.cancel();
            await sleep(wait);
        }

        if (response.status === 429) {
            console.log("요청 제한이 계속되어 작업을 중단합니다.");
            break;
        }

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const contentType = response.headers
            .get("content-type")
            ?.split(";")[0];

        const extensions = {
            "image/jpeg": "jpg",
            "image/png": "png",
            "image/webp": "webp",
            "image/avif": "avif",
            "image/gif": "gif",
            "image/svg+xml": "svg"
        };

        const ext = extensions[contentType];

        if (!ext) {
            throw new Error("지원하지 않는 이미지 형식");
        }

        const fileName = `${food.id}.${ext}`;

        const buffer = Buffer.from(
            await response.arrayBuffer()
        );

        await fs.writeFile(
            `${imageDir}/${fileName}`,
            buffer
        );

        food.image = `/images/${fileName}`;

        // 성공할 때마다 JSON 저장
        await fs.writeFile(
            jsonPath,
            JSON.stringify(foods, null, 2),
            "utf8"
        );

        success++;
        console.log(`성공: ${food.name}`);

    } catch (error) {
        failed++;
        console.error(`실패: ${food.name}`, error.message);
    }

    // 다음 이미지 다운로드 전 5초 대기
    await sleep(5000);
}

console.log("--------------------");
console.log(`다운로드 성공: ${success}개`);
console.log(`다운로드 실패: ${failed}개`);
console.log(`기존 이미지: ${skipped}개`);
console.log("작업 종료!");