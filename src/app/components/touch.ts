export const TOUCH_SCREEN = "(hover: none), (pointer: coarse), (any-pointer: coarse)";

export const isTouchScreen = () => typeof matchMedia !== "undefined" && matchMedia(TOUCH_SCREEN).matches;
