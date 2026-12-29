import React, { useState, useContext } from 'react';
import { Sidebar, Image, Icon } from 'semantic-ui-react';
import PropTypes from 'prop-types';
import {
  ENDPOINT_WORK_IMAGE,
} from "../../Endpoints/urls";
import Notes from './Notes';
import SidebarSearch from './Search';
import { GlobalAppContext } from "../../GlobalAppContext";
import "./index.scss";

const BookSidebar = ({ sidebarVisible, data, openWorkInfoModal, openDownloadModal, openSearch, setSidebarVisible, openNotes, notesCount, onNotesChanged, inverted, defaultQuery, searchState }) => {
  const [notesOpen, setNotesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchMounted, setSearchMounted] = useState(false);
  const { authentication } = useContext(GlobalAppContext);

  // Notes require an account; only prompt once we know the user isn't logged in
  const notLoggedIn = authentication && authentication.authLoadingDone && !authentication.authenticated;

  const authors = data?.authors ? data.authors.map((author) => author.name).join(', ') : null;

  const actions = [
    { label: 'Information', icon: 'info circle', onClick: openWorkInfoModal },
    { label: 'Download', icon: 'download', onClick: openDownloadModal },
    { label: 'Search', icon: 'search', onClick: openSearch },
  ];

  return (
    <Sidebar
      as="aside"
      animation="overlay"
      visible={sidebarVisible}
      onHide={() => setSidebarVisible(false)}
      className="bookSidebar"
    >
      <div className="bookSidebarHeader">
        <div className="bookSidebarCover">
          {data?.work && (
            <Image src={ENDPOINT_WORK_IMAGE(data.work.title_slug, 400)} />
          )}
        </div>
        <div className="bookSidebarTitleBlock">
          <div className="bookSidebarEyebrow">Now reading</div>
          <h3 className="bookSidebarTitle">{data?.work ? data.work.title : 'Loading…'}</h3>
          {authors && <div className="bookSidebarAuthors">{authors}</div>}
        </div>
      </div>

      <nav className="bookSidebarActions">
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            className="bookSidebarAction"
            onClick={() => action.onClick()}
          >
            <Icon name={action.icon} />
            <span>{action.label}</span>
          </button>
        ))}
      </nav>

      <section className={`bookSidebarSection bookSidebarSearchSection${searchOpen ? ' open' : ''}`}>
        <button
          type="button"
          className="bookSidebarSectionHeader"
          aria-expanded={searchOpen}
          onClick={() => { setSearchOpen(!searchOpen); setSearchMounted(true); }}
        >
          <span className="bookSidebarSectionTitle">Search</span>
          <Icon name="chevron down" className="bookSidebarChevron" />
        </button>
        {/* Stay mounted once opened so the query, options and results survive collapsing */}
        {searchMounted && (
          <div className="bookSidebarSectionBody" hidden={!searchOpen}>
            <SidebarSearch defaultQuery={defaultQuery} searchState={searchState} />
          </div>
        )}
      </section>

      <section className={`bookSidebarSection${notesOpen ? ' open' : ''}`}>
        <button
          type="button"
          className="bookSidebarSectionHeader"
          aria-expanded={notesOpen}
          onClick={() => setNotesOpen(!notesOpen)}
        >
          <span className="bookSidebarSectionTitle">Notes</span>
          {!notLoggedIn && <span className="bookSidebarCount">{notesCount ?? 0}</span>}
          <Icon name="chevron down" className="bookSidebarChevron" />
        </button>
        {notesOpen && data?.work && notLoggedIn && (
          <div className="bookSidebarSectionBody">
            <div className="bookSidebarLoginPrompt">
              <Icon name="sticky note outline" size="big" />
              <div className="bookSidebarLoginPromptTitle">Log in to use notes</div>
              <div className="bookSidebarLoginPromptText">
                <button type="button" className="bookSidebarLoginLink" onClick={() => authentication.openLoginWindow()}>
                  Log in
                </button>
                <span> to create and view your notes for this passage.</span>
              </div>
            </div>
          </div>
        )}
        {notesOpen && data?.work && !notLoggedIn && (
          <div className="bookSidebarSectionBody">
            <Notes
              work={data.work.title_slug}
              division={data.chapter.full_descriptor.split('/')}
              inverted={inverted}
              onNotesChanged={onNotesChanged}
            />
          </div>
        )}
      </section>
    </Sidebar>
  )
}

BookSidebar.defaultProps = {
  openNotes: null,
  notesCount: null,
  onNotesChanged: null,
  data: null,
  inverted: false,
  defaultQuery: '',
  searchState: null,
}

BookSidebar.propTypes = {
  sidebarVisible: PropTypes.bool.isRequired,
  data: PropTypes.shape({
    authors: PropTypes.arrayOf(PropTypes.shape({
      name: PropTypes.string,
    })),
    work: PropTypes.shape({
      title: PropTypes.string,
      title_slug: PropTypes.string,
    }),
    chapter: PropTypes.shape({
      full_descriptor: PropTypes.string,
    }),
    divisions: PropTypes.arrayOf(PropTypes.shape({
      description: PropTypes.string,
      type: PropTypes.string,
      label: PropTypes.string,
    }))
  }),
  openWorkInfoModal: PropTypes.func.isRequired,
  openDownloadModal: PropTypes.func.isRequired,
  openSearch: PropTypes.func.isRequired,
  setSidebarVisible: PropTypes.func.isRequired,
  openNotes: PropTypes.func,
  notesCount: PropTypes.number,
  onNotesChanged: PropTypes.func,
  inverted: PropTypes.bool,
  defaultQuery: PropTypes.string,
  // eslint-disable-next-line react/forbid-prop-types
  searchState: PropTypes.object,
}

export default BookSidebar;
