import { Button, Components, Modal, TextInput } from "discord-hono";

export const NOTE_OPEN_MODAL_ID = "note_open_modal";
export const NOTE_CLEAR_ID = "note_clear";
export const NOTE_MODAL_ID = "note_create_modal";
export const NOTE_TEXT_INPUT_ID = "note_text";

/**
 * Builds the interactive action row for `/note` responses.
 *
 * @returns `Components` builder with Add Note and Clear Notes buttons.
 */
export function buildNoteComponents() {
  return new Components().row(
    new Button(NOTE_OPEN_MODAL_ID, "Add Note", "Primary"),
    new Button(NOTE_CLEAR_ID, "Clear Notes", "Danger"),
  );
}

/**
 * Builds the modal for creating a new note.
 *
 * @returns `Modal` builder with a paragraph text input.
 */
export function buildNoteModal() {
  return new Modal(NOTE_MODAL_ID, "Add a Note").row(
    new TextInput(NOTE_TEXT_INPUT_ID, "Note", "Multi").required().max_length(500),
  );
}
