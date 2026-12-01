"use client";

import { useSyncExternalStore } from "react";
import { getDefaults, getPlate, subscribe } from "./plate";

export const usePlate = () => useSyncExternalStore(subscribe, getPlate, getDefaults);
