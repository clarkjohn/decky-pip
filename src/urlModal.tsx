import {
    TextField,
    ConfirmModal,
    ModalRootProps
} from "@decky/ui";
import { useEffect, useState } from "react";

import { modalWithState } from "./modal";
import { useGlobalState } from "./globalState";
import { normalizeSource } from "./source";

export const UrlModal = (props: ModalRootProps) => {
    const [{ url }, setGlobalState] = useGlobalState();
    const [field, setField] = useState(url);
    let normalizedSource: string | undefined;
    let error: string | undefined;

    try {
        normalizedSource = normalizeSource(field);
    } catch (caught) {
        error = caught instanceof Error ? caught.message : 'Invalid address.';
    }

    useEffect(() => {
        setGlobalState(state => ({
            ...state,
            visible: false
        }));

        return () => setGlobalState(state => ({
            ...state,
            visible: true
        }));
    }, [])

    return <ConfirmModal
        {...props}
        strTitle='Media or website'
        bOKDisabled={!normalizedSource}
        onOK={() => {
            if (!normalizedSource) {
                return;
            }

            setGlobalState(state => ({
                ...state,
                visible: true,
                url: normalizedSource,
                sourcePath: ''
            }));
        }}
        onCancel={() => {
            setGlobalState(state => ({
                ...state,
                visible: true
            }))
        }}>
        <TextField
            value={field}
            description={error}
            focusOnMount={true}
            bShowClearAction={true}
            onChange={e => setField(e.target.value)} />
    </ConfirmModal>;
}

export const UrlModalWithState = modalWithState(UrlModal);
