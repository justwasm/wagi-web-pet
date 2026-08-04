/**
 * 深度合并对象
 */
declare function deepMerge<T extends Record<string, any>>(target: T, source: any): T;
/**
 * 创建 DOM 元素
 */
declare function createElement(html: string): HTMLElement;
/**
 * 淡入
 */
declare function fadeIn(el: HTMLElement, duration?: number): Promise<void>;
/**
 * 淡出
 */
declare function fadeOut(el: HTMLElement, duration?: number): Promise<void>;
/**
 * 动画
 */
declare function animate(el: HTMLElement, props: Record<string, number>, duration?: number): Promise<void>;
/**
 * 计算消息窗口大小
 * @param text
 */
declare function countMessageSize(text: string): {
    height: number;
    width: number;
};
/**
 * 计算对角线长度
 * @param x
 * @param y
 */
declare function countDiagonal(x: number, y: number): number;
/**
 * 根据象限计算旋转的角度
 * @param quadrant 象限
 * @param angle 角度
 */
declare function countAngle(quadrant: number, angle: number): number | undefined;
/**
 * 基于页面左上角的坐标，计算位置象限
 * @param orgin
 * @param target
 */
declare function countQuadrant(orgin: {
    left: number;
    top: number;
}, target: {
    left: number;
    top: number;
}): number;
/**
 * 获取深层属性
 * @param obj 对象
 * @param path 属性
 * @param separator 分隔符
 */
declare function getDeepAttrValue(obj: Record<string, any>, path: string, separator: string): any;
/**
 * 默认词典
 *  [
 *      [回答],
 *      [交流],
 *      [招呼]
 *  ]
 */
declare const defaultDictionary: Record<string, any>;
export { deepMerge, createElement, fadeIn, fadeOut, animate, countMessageSize, countDiagonal, countAngle, countQuadrant, getDeepAttrValue, defaultDictionary };
//# sourceMappingURL=utils.d.ts.map