import { callable } from "@decky/api";

export interface PreparedVideo {
    width: number
    height: number
    aspectRatio: number
    sourcePath: string
    playerUrl: string
}

export const prepareVideo = callable<[sourcePath: string], PreparedVideo>('prepare_video');
export const getNextVideo = callable<
    [sourcePath: string, extensions: string[]],
    PreparedVideo | null
>('next_video');
