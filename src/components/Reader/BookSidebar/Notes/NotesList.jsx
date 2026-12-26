import React, { useState } from 'react';
import {
  Button,
  Icon,
  Pagination,
  Placeholder,
} from 'semantic-ui-react';
import PropTypes from 'prop-types';
import './NotesList.scss';

export const STATE_LOADING = 0;
export const STATE_ERROR = 1;
export const STATE_LIST = 2;
export const STATE_NO_NOTES = 3;
export const STATE_EDIT = 4;

const numberOfPlaceholderRows = 4;

const UserNotesList = ({ notes, pageSize, onSelectNote, onCreateNewNote, topContent, isLoading, inverted }) => {

  const [activePage, setActivePage] = useState(1);
  let state = STATE_NO_NOTES;
  let totalPages = 0;
  let pagedNotes = null;

  if (isLoading) {
    state = STATE_LOADING;
  }

  // Determine the current page
  else if (notes && notes.length > 0) {
    totalPages = Math.ceil(notes.length / pageSize);
    const start = (activePage - 1) * pageSize;
    pagedNotes = notes.slice(start, start + pageSize);
    state = STATE_LIST;
  }

  const onPageChange = (event, data) => {
    setActivePage(data.activePage);
  }

  return (
    <div className="sidebarNotes">
      {topContent && <div className="sidebarNotesMessages">{topContent}</div>}
      {state === STATE_NO_NOTES && (
        <div className="sidebarNotesEmpty">
          <Icon name="sticky note outline" size="big" />
          <div className="sidebarNotesEmptyTitle">No notes yet</div>
          <div className="sidebarNotesEmptyText">Notes you add for this passage will appear here.</div>
          {onCreateNewNote && (
            <Button size="small" primary onClick={onCreateNewNote}>
              <Icon name="plus" />
              Create Note
            </Button>
          )}
        </div>
      )}
      {state !== STATE_NO_NOTES && (
        <>
          {onCreateNewNote && state === STATE_LIST && (
            <div className="sidebarNotesToolbar">
              <Button size="mini" compact basic inverted={inverted} onClick={onCreateNewNote}>
                <Icon name="plus" />
                New Note
              </Button>
            </div>
          )}
          <ul className="sidebarNotesList">
            {state === STATE_LOADING && (
              [...Array(numberOfPlaceholderRows)].map((x, index) => (
                // eslint-disable-next-line react/no-array-index-key
                <li className="sidebarNote" key={index}>
                  <Placeholder inverted={inverted} fluid>
                    <Placeholder.Line length="medium" />
                  </Placeholder>
                </li>
              ))
            )}
            {state === STATE_LIST && (
              pagedNotes.map((note) => {
                return (
                  <li key={note.id}>
                    <button
                      type="button"
                      className="sidebarNote"
                      onClick={() => onSelectNote(note)}
                      title={note.title}
                    >
                      <Icon name="sticky note outline" className="sidebarNoteIcon" />
                      <span className="sidebarNoteTitle">{note.title || 'Untitled note'}</span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
          {state === STATE_LIST && totalPages > 1 && (
            <div className="sidebarNotesPaginator">
              <Pagination
                size="mini"
                inverted={inverted}
                activePage={activePage}
                totalPages={totalPages}
                onPageChange={onPageChange}
                boundaryRange={0}
                siblingRange={1}
                ellipsisItem={null}
                firstItem={null}
                lastItem={null}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

UserNotesList.propTypes = {
  // eslint-disable-next-line react/forbid-prop-types
  notes: PropTypes.arrayOf(PropTypes.object),
  onSelectNote: PropTypes.func.isRequired,
  onCreateNewNote: PropTypes.func.isRequired,
  topContent: PropTypes.element,
  isLoading: PropTypes.bool,
  inverted: PropTypes.bool,
  pageSize: PropTypes.number,
};

UserNotesList.defaultProps = {
  topContent: null,
  isLoading: false,
  notes: null,
  inverted: false,
  pageSize: 10,
}

export default UserNotesList;
