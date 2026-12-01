//! Restricted, read-only catalogue browsing with the existing credential resolver.
use super::{TmdbProvider, PROVIDER_ID};
use super::client::Params;
use crate::{ProviderError, model::RequestOptions};

fn invalid() -> ProviderError {
    ProviderError::Request { provider: PROVIDER_ID.to_owned(), message: "Invalid catalogue request".to_owned() }
}

fn catalogue_params(endpoint: &str, values: &[Vec<String>]) -> Result<Params, ProviderError> {
    if !matches!(endpoint, "discover/movie" | "discover/tv" | "search/movie" | "search/tv" | "genre/movie/list" | "genre/tv/list" | "configuration") || values.len() > 24 {
        return Err(invalid());
    }
    let mut params: Params = vec![("language", "it-IT".to_owned())];
    if endpoint.starts_with("discover/") || endpoint.starts_with("search/") {
        params.push(("include_adult", "false".to_owned()));
    }
    for pair in values {
        if pair.len() != 2 || pair[1].len() > 500 { return Err(invalid()); }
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
            "first_air_date.gte" => "first_air_date.gte",
            "first_air_date.lte" => "first_air_date.lte",
            "with_genres" => "with_genres",
            "without_genres" => "without_genres",
            "with_original_language" => "with_original_language",
            _ => return Err(invalid()),
        };
        if params.iter().any(|(key, _)| *key == name) { return Err(invalid()); }
        if name == "page" && !pair[1].parse::<u16>().is_ok_and(|n| (1..=500).contains(&n)) { return Err(invalid()); }
        if endpoint.starts_with("genre/") || endpoint == "configuration" { return Err(invalid()); }
        if endpoint.starts_with("search/") && !matches!(name, "query" | "page" | "primary_release_year" | "first_air_date_year") { return Err(invalid()); }
        params.push((name, pair[1].clone()));
    }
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
    fn accepts_metadata_genres_only_on_discovery() {
        assert!(catalogue_params("discover/movie", &[pair("with_genres", "27,28")]).is_ok());
        assert!(catalogue_params("search/movie", &[pair("with_genres", "27")]).is_err());
    }
}
