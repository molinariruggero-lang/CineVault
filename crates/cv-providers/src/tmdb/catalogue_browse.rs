//! Restricted, read-only catalogue browsing with the existing credential resolver.
use super::{TmdbProvider, PROVIDER_ID};
use super::client::Params;
use crate::{ProviderError, model::RequestOptions};

fn invalid() -> ProviderError {
    ProviderError::Request { provider: PROVIDER_ID.to_owned(), message: "Invalid catalogue request".to_owned() }
}

fn valid_id(value: &str, allow_zero: bool) -> bool {
    !value.is_empty() && value.bytes().all(|b| b.is_ascii_digit()) && value.parse::<u32>().is_ok_and(|n| n > 0 || allow_zero)
}

fn detail_append(endpoint: &str) -> Option<&'static str> {
    let parts: Vec<_> = endpoint.split('/').collect();
    match parts.as_slice() {
        ["movie", id] if valid_id(id, false) => Some("credits,release_dates"),
        ["tv", id] if valid_id(id, false) => Some("credits,content_ratings"),
        ["tv", id, "season", season] if valid_id(id, false) && valid_id(season, true) => Some(""),
        ["movie" | "tv", id, "watch", "providers"] if valid_id(id, false) => Some(""),
        _ => None,
    }
}

fn catalogue_params(endpoint: &str, values: &[Vec<String>]) -> Result<Params, ProviderError> {
    let detail = detail_append(endpoint);
    if (!matches!(endpoint, "discover/movie" | "discover/tv" | "search/movie" | "search/tv" | "genre/movie/list" | "genre/tv/list" | "configuration" | "watch/providers/movie" | "watch/providers/tv") && detail.is_none()) || values.len() > 24 {
        return Err(invalid());
    }
    let mut params: Params = vec![("language", "it-IT".to_owned())];
    if endpoint.starts_with("watch/providers/") { params.push(("watch_region", "IT".to_owned())); }
    if endpoint.starts_with("discover/") || endpoint.starts_with("search/") {
        params.push(("include_adult", "false".to_owned()));
    }
    if let Some(append) = detail.filter(|s| !s.is_empty()) {
        params.push(("append_to_response", append.to_owned()));
    }
    for pair in values {
        if pair.len() != 2 || pair[1].len() > 500 { return Err(invalid()); }
        if let Some(append) = detail {
            match pair[0].as_str() {
                "language" => continue,
                "append_to_response" if !append.is_empty() && pair[1] == append => continue,
                _ => return Err(invalid()),
            }
        }
        if endpoint.starts_with("watch/providers/") {
            if pair[0] == "language" || (pair[0] == "watch_region" && pair[1] == "IT") { continue; }
            return Err(invalid());
        }
        let name = match pair[0].as_str() {
            "language" | "include_adult" => continue,
            "page" => "page",
            "query" => "query",
            "primary_release_year" => "primary_release_year",
            "first_air_date_year" => "first_air_date_year",
            "sort_by" => "sort_by",
            "vote_count.gte" => "vote_count.gte",
            "vote_average.gte" => "vote_average.gte",
            "primary_release_date.lte" => "primary_release_date.lte",
            "primary_release_date.gte" => "primary_release_date.gte",
            "first_air_date.gte" => "first_air_date.gte",
            "first_air_date.lte" => "first_air_date.lte",
            "with_genres" => "with_genres",
            "without_genres" => "without_genres",
            "with_original_language" => "with_original_language",
            "watch_region" => "watch_region",
            "with_watch_providers" => "with_watch_providers",
            "with_watch_monetization_types" => "with_watch_monetization_types",
            _ => return Err(invalid()),
        };
        if params.iter().any(|(key, _)| *key == name) { return Err(invalid()); }
        if name == "page" && !pair[1].parse::<u16>().is_ok_and(|n| (1..=500).contains(&n)) { return Err(invalid()); }
        if endpoint.starts_with("genre/") || endpoint == "configuration" { return Err(invalid()); }
        if endpoint.starts_with("search/") && !matches!(name, "query" | "page" | "primary_release_year" | "first_air_date_year") { return Err(invalid()); }
        if name == "watch_region" && pair[1] != "IT" { return Err(invalid()); }
        if name == "with_watch_providers" && !pair[1].split('|').all(|id| valid_id(id, false)) { return Err(invalid()); }
        if name == "with_watch_monetization_types" && !pair[1].split('|').all(|v| matches!(v, "flatrate" | "free" | "ads" | "rent" | "buy")) { return Err(invalid()); }
        params.push((name, pair[1].clone()));
    }
    if params.iter().any(|(k,_)| matches!(*k, "with_watch_providers" | "with_watch_monetization_types")) && !params.iter().any(|(k,v)| *k == "watch_region" && v == "IT") { return Err(invalid()); }
    Ok(params)
}

impl TmdbProvider {
    /// Read official metadata only. The saved API key is resolved natively.
    pub async fn catalogue_json(&self, endpoint: &str, params: &[Vec<String>]) -> Result<serde_json::Value, ProviderError> {
        let params = catalogue_params(endpoint, params)?;
        let options = RequestOptions { bypass_cache: true, ..RequestOptions::default() };
        self.get(endpoint, params, &options).await
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn pair(k: &str, v: &str) -> Vec<String> { vec![k.to_owned(), v.to_owned()] }
    #[test]
    fn restricts_endpoints() {
        for endpoint in ["https://other.invalid", "../account", "account", "authentication/token/new"] {
            assert!(catalogue_params(endpoint, &[]).is_err());
        }
    }
    #[test]
    fn rejects_credentials_and_duplicate_keys() {
        assert!(catalogue_params("discover/movie", &[pair("api_key", "secret")]).is_err());
        assert!(catalogue_params("discover/movie", &[pair("page", "1"), pair("page", "2")]).is_err());
    }
    #[test]
    fn fixes_language_and_adult_filter() {
        let p = catalogue_params("discover/movie", &[pair("language", "en"), pair("include_adult", "true")]).unwrap();
        assert_eq!(p, vec![("language", "it-IT".to_owned()), ("include_adult", "false".to_owned())]);
    }
    #[test]
    fn bounds_page_and_rejects_malformed_pairs() {
        for v in ["0","501","-1","x"] { assert!(catalogue_params("discover/movie", &[pair("page", v)]).is_err()); }
        assert!(catalogue_params("discover/movie", &[vec!["page".to_owned()]]).is_err());
    }
    #[test]
    fn restricts_detail_endpoints_and_appended_fields() {
        assert!(catalogue_params("movie/123", &[pair("append_to_response", "credits,release_dates")]).is_ok());
        assert!(catalogue_params("tv/42/season/0", &[]).is_ok());
        assert!(catalogue_params("movie/42/watch/providers", &[]).is_ok());
        assert!(catalogue_params("tv/42/watch/providers", &[]).is_ok());
        assert!(catalogue_params("movie/0/watch/providers", &[]).is_err());
        assert!(catalogue_params("movie/42/watch/providers", &[pair("api_key", "secret")]).is_err());
        for path in ["tv/0", "movie/../account", "movie/123/account_states", "tv/1/season/-1", "tv/1/season/999999999999", "movie/1?api_key=x"] {
            assert!(catalogue_params(path, &[]).is_err());
        }
        assert!(catalogue_params("movie/123", &[pair("append_to_response", "account_states")]).is_err());
        assert!(catalogue_params("tv/123/season/0", &[pair("page", "1")]).is_err());
    }
    #[test]
    fn accepts_metadata_genres_only_on_discovery() {
        assert!(catalogue_params("discover/movie", &[pair("with_genres", "27,28")]).is_ok());
        assert!(catalogue_params("search/movie", &[pair("with_genres", "27")]).is_err());
    }
 #[test] fn italian_provider_discovery(){assert!(catalogue_params("watch/providers/movie",&[]).is_ok());assert!(catalogue_params("watch/providers/tv",&[pair("watch_region","US")]).is_err());assert!(catalogue_params("discover/movie",&[pair("watch_region","IT"),pair("with_watch_providers","8|119"),pair("with_watch_monetization_types","flatrate|rent")]).is_ok());assert!(catalogue_params("discover/movie",&[pair("with_watch_providers","8")]).is_err());assert!(catalogue_params("discover/tv",&[pair("watch_region","IT"),pair("with_watch_providers","8|bad")]).is_err());assert!(catalogue_params("search/movie",&[pair("watch_region","IT")]).is_err());}
}
