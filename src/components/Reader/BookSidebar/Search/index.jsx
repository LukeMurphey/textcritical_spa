import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import { Icon } from 'semantic-ui-react';
import { ENDPOINT_SEARCH } from '../../../Endpoints/urls';
import { SEARCH } from '../../../URLs';
import './index.scss';

const PAGE_LENGTH = 5;
// The standalone search page shows 10 results per page
const STANDALONE_PAGE_LENGTH = 10;

const plural = (count, singular, pluralForm) => `${count} ${count === 1 ? singular : pluralForm}`;

/**
 * A compact search panel for the reader sidebar.
 */
const SidebarSearch = ({ defaultQuery, searchState }) => {
  const [query, setQuery] = useState(defaultQuery);
  const [relatedForms, setRelatedForms] = useState(false);
  const [ignoreDiacritics, setIgnoreDiacritics] = useState(false);
  const [page, setPage] = useState(1);
  const [resultSet, setResultSet] = useState(null);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);
  const searchCount = useRef(0);

  // Reset the default query when the user navigates to a different work/section (unless they ran a search)
  useEffect(() => {
    if (!resultSet) {
      setQuery(defaultQuery);
    }
  }, [defaultQuery]);

  const executeSearch = (requestedPage = 1) => {
    if (!query.trim()) {
      return;
    }
    searchCount.current += 1;
    const localCount = searchCount.current;
    setSearching(true);
    setError(null);
    setPage(requestedPage);

    fetch(ENDPOINT_SEARCH(query, requestedPage, relatedForms, ignoreDiacritics, null, PAGE_LENGTH))
      .then((res) => res.json())
      .then((data) => {
        if (localCount === searchCount.current) {
          setResultSet(data);
          setSearching(false);
        }
      })
      .catch((e) => {
        if (localCount === searchCount.current) {
          setError(e.toString());
          setResultSet(null);
          setSearching(false);
        }
      });
  };

  const onSubmit = (e) => {
    e.preventDefault();
    executeSearch(1);
  };

  const lastPage = resultSet ? Math.max(1, Math.ceil(resultSet.result_count / PAGE_LENGTH)) : 1;

  // Map to the standalone page that contains the first result shown here
  const standalonePage = Math.floor(((page - 1) * PAGE_LENGTH) / STANDALONE_PAGE_LENGTH) + 1;
  const standaloneUrl = SEARCH(query, ignoreDiacritics, relatedForms, standalonePage);

  const standaloneLink = {
    pathname: standaloneUrl.split('?')[0],
    search: `?${standaloneUrl.split('?')[1] || ''}`,
    state: { ...(searchState || {}), runSearch: Boolean(query.trim()) },
  };

  return (
    <div className="sidebarSearch">
      <form className="sidebarSearchForm" onSubmit={onSubmit}>
        <input
          type="text"
          className="sidebarSearchInput"
          aria-label="Search query"
          placeholder="e.g. νόμου or no/mou"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" className="sidebarSearchButton" aria-label="Search" disabled={searching}>
          <Icon name={searching ? 'circle notched' : 'search'} loading={searching} />
        </button>
      </form>
      <label className="sidebarSearchOption" htmlFor="sidebarSearchRelated">
        <input id="sidebarSearchRelated" type="checkbox" checked={relatedForms} onChange={(e) => setRelatedForms(e.target.checked)} />
        Search related Greek forms
      </label>
      <label className="sidebarSearchOption" htmlFor="sidebarSearchDiacritics">
        <input id="sidebarSearchDiacritics" type="checkbox" checked={ignoreDiacritics} onChange={(e) => setIgnoreDiacritics(e.target.checked)} />
        Search ignoring diacritics
      </label>

      <Link className="sidebarSearchStandalone" to={standaloneLink}>
        <Icon name="external alternate" />
        Open in search page
      </Link>

      {error && (
      <div className="sidebarSearchMessage error">
        {`Unable to perform the search: ${error}`}
      </div>
)}

      {!error && !searching && resultSet && resultSet.result_count === 0 && (
        <div className="sidebarSearchMessage">No results found</div>
      )}

      {!error && resultSet && resultSet.result_count > 0 && (
        <>
          <div className="sidebarSearchMeta">
            {plural(resultSet.match_count, 'word match', 'word matches')}
            {' in '}
            {plural(resultSet.result_count, 'verse', 'verses')}
          </div>
          <ul className="sidebarSearchResults">
            {resultSet.results.map((result) => (
              <li key={result.url}>
                <a href={result.url} className="sidebarSearchResultTitle">
                  {result.work}
                  {' '}
                  {result.description}
                </a>
                {/* eslint-disable-next-line react/no-danger */}
                <div className="sidebarSearchHighlights" dangerouslySetInnerHTML={{ __html: result.highlights }} />
              </li>
            ))}
          </ul>
          {lastPage > 1 && (
            <div className="sidebarSearchPager">
              <button type="button" disabled={page <= 1 || searching} onClick={() => executeSearch(page - 1)}>
                <Icon name="chevron left" />
              </button>
              <span>{`Page ${page} of ${lastPage}`}</span>
              <button type="button" disabled={page >= lastPage || searching} onClick={() => executeSearch(page + 1)}>
                <Icon name="chevron right" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

SidebarSearch.propTypes = {
  defaultQuery: PropTypes.string,
  // eslint-disable-next-line react/forbid-prop-types
  searchState: PropTypes.object,
};

SidebarSearch.defaultProps = {
  defaultQuery: '',
  searchState: null,
};

export default SidebarSearch;
