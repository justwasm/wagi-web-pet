/**
 * 获取jquery依赖库
 */
declare function getJquery(): Promise<unknown>;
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
declare function countAngle(quadrant: number, angle: number): number;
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
declare const defaultDictionary: Object;
export { getJquery, countMessageSize, countDiagonal, countAngle, countQuadrant, getDeepAttrValue, defaultDictionary };
//# sourceMappingURL=utils.d.ts.map