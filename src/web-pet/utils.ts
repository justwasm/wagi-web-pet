/**
 * 深度合并对象
 */
function deepMerge<T extends Record<string, any>>(target: T, source: any): T {
    const output: any = { ...target };
    if (isObject(target) && isObject(source)) {
        Object.keys(source).forEach(key => {
            if (isObject(source[key])) {
                if (!(key in target)) {
                    output[key] = source[key];
                } else {
                    output[key] = deepMerge(target[key], source[key]);
                }
            } else {
                output[key] = source[key];
            }
        });
    }
    return output;
}

function isObject(item: any): item is Record<string, any> {
    return item && typeof item === 'object' && !Array.isArray(item);
}

/**
 * 创建 DOM 元素
 */
function createElement(html: string): HTMLElement {
    const div = document.createElement('div');
    div.innerHTML = html.trim();
    return div.firstElementChild as HTMLElement;
}

/**
 * 淡入
 */
function fadeIn(el: HTMLElement, duration = 500): Promise<void> {
    return new Promise(resolve => {
        el.style.opacity = '0';
        el.style.display = 'block';
        requestAnimationFrame(() => {
            el.style.transition = `opacity ${duration}ms`;
            el.style.opacity = '1';
            setTimeout(resolve, duration);
        });
    });
}

/**
 * 淡出
 */
function fadeOut(el: HTMLElement, duration = 500): Promise<void> {
    return new Promise(resolve => {
        el.style.opacity = '1';
        requestAnimationFrame(() => {
            el.style.transition = `opacity ${duration}ms`;
            el.style.opacity = '0';
            setTimeout(() => {
                el.style.display = 'none';
                resolve();
            }, duration);
        });
    });
}

/**
 * 动画
 */
function animate(el: HTMLElement, props: Record<string, number>, duration = 500): Promise<void> {
    return new Promise(resolve => {
        const start: Record<string, number> = {};
        const keys = Object.keys(props);
        keys.forEach(key => {
            start[key] = parseFloat((getComputedStyle(el) as any)[key]) || 0;
        });
        const startTime = performance.now();
        
        function step(now: number) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            keys.forEach(key => {
                const current = start[key] + (props[key] - start[key]) * progress;
                (el.style as any)[key] = current + 'px';
            });
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                resolve();
            }
        }
        requestAnimationFrame(step);
    });
}

/**
 * 计算消息窗口大小
 * @param text
 */
function countMessageSize(text: string) {
    const size = {
        s: {
            "height": 50,
            "width": 100
        },
        m: {
            "height": 70,
            "width": 150
        },
        l: {
            "height": 90,
            "width": 250
        }
    }
    const len = text.length;
    return len < 10 ? size.s : (
        len < 30 ? size.m : size.l
    );
}

/**
 * 计算对角线长度
 * @param x 
 * @param y 
 */
function countDiagonal(x: number, y: number) {
    return Math.sqrt(x * x + y * y);
}

/**
 * 根据象限计算旋转的角度
 * @param quadrant 象限
 * @param angle 角度
 */
function countAngle(quadrant: number, angle: number) {
    if (quadrant == 1) {
        return 90 - angle;
    }
    if (quadrant == 2) {
        return 270 + angle;
    }
    if (quadrant == 3) {
        return 270 - angle;
    }
    if (quadrant == 4) {
        return 90 + angle;
    }
}

/**
 * 基于页面左上角的坐标，计算位置象限
 * @param orgin 
 * @param target 
 */
function countQuadrant(orgin: { left: number; top: number }, target: { left: number; top: number }) {
    const x: string = target.left - orgin.left > 0 ? "1" : "0";
    const y: string = target.top - orgin.top > 0 ? "1" : "0";

    const quadrant: Record<string, number> = {
        "11": 4,
        "01": 3,
        "00": 2,
        "10": 1
    };

    return quadrant[x + y];
}

/**
 * 获取深层属性
 * @param obj 对象
 * @param path 属性
 * @param separator 分隔符
 */
function getDeepAttrValue(obj: Record<string, any>, path: string, separator: string) {
    let value: any;
    path.split(separator).forEach((item, i) => {
        i ? value = value[item] : value = obj[item];
    });
    return value;
}

/**
 * 默认词典
 *  [
 *      [回答],
 *      [交流],
 *      [招呼]
 *  ]
 */
const defaultDictionary: Record<string, any> = {
    answer: [
        { key: "你好,hello,雷猴", value: "你好" },
        { key: "名字,你叫什么名字", value: "为什么要告诉你" },
    ],
    conversation: [
        { key: "random", value: "..." },
        { key: "random", value: "你好，人类" },
        { key: "random", value: "-. -" },
        { key: "random", value: "(^・ω・^ )" },
        { key: "random", value: "今天遇到了什么有趣的事情了吗？" },
        { key: "hover", value: "- -" },
        { key: "hover", value: "莫挨老子" },
        { key: "hover", value: "老是碰我干嘛" }
    ],
    greet: [
        { key: "common", value: "很高兴认识你" },
        { key: "beforeSunrise", value: "天快亮了吧" },
        { key: "earlyMorning", value: "新的一天，要开心啊" },
        { key: "earlyMorning", value: "你也起的挺早的" },
        { key: "earlyMorning", value: "(￣o￣) . z Z" },
        { key: "morning", value: "早上好" },
        { key: "afternoon", value: "下午好" },
        { key: "afternoon", value: "下午就是漫长难熬" },
        { key: "night", value: "晚上好" },
        { key: "night", value: "该动身回家了" },
        { key: "latenight", value: "很晚了，该去睡觉了" },
        { key: "latenight", value: "(￣o￣) . z Z" },
        { key: "midnight", value: "去睡觉，现在，马上！" },
        { key: "midnight", value: "已经很晚了，马上睡觉！" }
    ]
};

export {
    deepMerge,
    createElement,
    fadeIn,
    fadeOut,
    animate,
    countMessageSize,
    countDiagonal,
    countAngle,
    countQuadrant,
    getDeepAttrValue,
    defaultDictionary
};
