import {
    PanelSection,
    PanelSectionRow,
    DropdownItem,
    SliderField,
    showModal,
    ButtonItem,
    ToggleField
} from "@decky/ui";
import { FileSelectionType, openFilePicker, toaster } from "@decky/api";
import { useEffect } from "react";
import { FaEdit, FaFolderOpen } from "react-icons/fa";

import { MediaStorage, Position, ViewMode } from "./util";
import { useGlobalState } from "./globalState";
import { UrlModalWithState } from "./urlModal";
import { MEDIA_FILE_EXTENSIONS, normalizeSource } from "./source";
import { prepareVideo } from "./media";

export const Settings = () => {
    const [{ viewMode, position, margin, url, size, mediaStorage, autoPlayNext }, setGlobalState, stateContext] = useGlobalState();

    useEffect(() => {
        setGlobalState(state => ({
            ...state,
            visible: true,
            viewMode: state.viewMode == ViewMode.Closed
                ? ViewMode.Picture
                : state.viewMode
        }));
    }, []);

    const positionOptions = [
        { label: 'Top Left', data: Position.TopLeft },
        { label: 'Top', data: Position.Top },
        { label: 'Top Right', data: Position.TopRight },
        { label: 'Right', data: Position.Right },
        { label: 'Bottom Right', data: Position.BottomRight },
        { label: 'Bottom', data: Position.Bottom },
        { label: 'Bottom Left', data: Position.BottomLeft },
        { label: 'Left', data: Position.Left },
    ];

    const browseMedia = async () => {
        setGlobalState(state => ({
            ...state,
            visible: false
        }));

        try {
            const selected = await openFilePicker(
                FileSelectionType.FILE,
                mediaStorage == MediaStorage.SdCard
                    ? '/run/media/deck'
                    : '/home/deck/Videos',
                true,
                true,
                undefined,
                MEDIA_FILE_EXTENSIONS,
                false,
                false
            );
            const sourcePath = selected.realpath || selected.path;
            let aspectRatio = 16 / 9;
            let playerUrl = normalizeSource(sourcePath);

            try {
                const prepared = await prepareVideo(sourcePath);
                aspectRatio = prepared.aspectRatio;
                playerUrl = prepared.playerUrl;
            } catch (error) {
                console.warn('Could not detect video aspect ratio; using 16:9', error);
            }

            setGlobalState(state => ({
                ...state,
                url: playerUrl,
                sourcePath,
                aspectRatio,
                visible: true,
                viewMode: ViewMode.Picture
            }));
        } catch (error) {
            if (error !== 'User canceled') {
                console.error('Failed to select media file', error);
                toaster.toast({
                    title: 'Picture in Picture',
                    body: 'Could not open the selected media file.',
                    critical: true
                });
            }
        } finally {
            setGlobalState(state => ({
                ...state,
                visible: true
            }));
        }
    };

    return <>
        <PanelSection>
            {viewMode == ViewMode.Closed && <>
                <PanelSectionRow>
                    <ButtonItem
                        bottomSeparator="none"
                        layout="below"
                        onClick={() => setGlobalState(state => ({
                            ...state,
                            viewMode: ViewMode.Picture
                        }))}>
                        Open
                    </ButtonItem>
                </PanelSectionRow>
            </>}
            {viewMode != ViewMode.Closed && <>
                <PanelSectionRow>
                    <ToggleField
                        label='SD card'
                        checked={mediaStorage == MediaStorage.SdCard}
                        onChange={checked => setGlobalState(state => ({
                            ...state,
                            mediaStorage: checked
                                ? MediaStorage.SdCard
                                : MediaStorage.Internal
                        }))} />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ButtonItem
                        label={mediaStorage == MediaStorage.SdCard
                            ? 'SD card media'
                            : 'Internal media'}
                        layout="below"
                        onClick={browseMedia}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <FaFolderOpen />
                            &nbsp;&nbsp;
                            Browse files
                        </div>
                    </ButtonItem>
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label='Auto-play next file'
                        checked={autoPlayNext}
                        onChange={autoPlayNext => setGlobalState(state => ({
                            ...state,
                            autoPlayNext
                        }))} />
                </PanelSectionRow>
                <PanelSectionRow>
                    <ButtonItem
                        label='Media or website'
                        layout="below"
                        onClick={() => showModal(<UrlModalWithState value={stateContext} />)}>
                        <div style={{ display: 'flex' }}>
                            <FaEdit />
                            &nbsp;&nbsp;
                            <div style={{ maxWidth: 180, textOverflow: 'ellipsis', overflow: 'hidden' }}>
                                {url}
                            </div>
                        </div>
                    </ButtonItem>
                </PanelSectionRow>
                <PanelSectionRow>
                    <ToggleField
                        label='Expand'
                        checked={viewMode == ViewMode.Expand}
                        onChange={checked => {
                            setGlobalState(state => ({
                                ...state,
                                viewMode: checked
                                    ? ViewMode.Expand
                                    : ViewMode.Picture
                            }))
                        }} />
                </PanelSectionRow>
            </>}
            {viewMode == ViewMode.Picture && <>
                <PanelSectionRow>
                    <DropdownItem
                        label='View'
                        selectedOption={position}
                        rgOptions={positionOptions}
                        onMenuOpened={() =>
                            setGlobalState(state => ({
                                ...state,
                                visible: false
                            }))}
                        onChange={option =>
                            setGlobalState(state => ({
                                ...state,
                                visible: true,
                                position: option.data,
                                viewMode: ViewMode.Picture
                            }))} />
                </PanelSectionRow>
                <PanelSectionRow>
                    <SliderField
                        label='Size'
                        value={size}
                        onChange={size =>
                            setGlobalState(state => ({
                                ...state,
                                size,
                                visible: true,
                                viewMode: ViewMode.Picture
                            }))}
                        min={0.70}
                        max={1.30}
                        step={0.15}
                        notchCount={3}
                        notchTicksVisible={true}
                        notchLabels={[
                            { label: "S", notchIndex: 0, value: 0.70 },
                            { label: "M", notchIndex: 1, value: 1 },
                            { label: "L", notchIndex: 2, value: 1.30 }
                        ]} />
                </PanelSectionRow>
                <PanelSectionRow>
                    <SliderField
                        label='Margin'
                        value={margin}
                        onChange={margin =>
                            setGlobalState(state => ({
                                ...state,
                                margin,
                                visible: true,
                                viewMode: ViewMode.Picture
                            }))}
                        min={0}
                        max={60}
                        step={15}
                        notchCount={3}
                        notchTicksVisible={true}
                        notchLabels={[
                            { label: "S", notchIndex: 0, value: 0 },
                            { label: "M", notchIndex: 1, value: 30 },
                            { label: "L", notchIndex: 2, value: 60 },
                        ]} />
                </PanelSectionRow>
            </>}
            {viewMode != ViewMode.Closed && <>
                <PanelSectionRow>
                    <ButtonItem
                        bottomSeparator="none"
                        layout="below"
                        onClick={() => setGlobalState(state => ({
                            ...state,
                            viewMode: ViewMode.Closed
                        }))}>
                        Close
                    </ButtonItem>
                </PanelSectionRow>
            </>}
        </PanelSection>
    </>;
};
