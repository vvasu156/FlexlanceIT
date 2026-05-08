// =============================================
// JobSphere – Location Data & Dynamic Helpers
// =============================================

const LOCATION_DATA = {
  'United Kingdom': [
    'London','Manchester','Birmingham','Leeds','Edinburgh','Bristol',
    'Liverpool','Glasgow','Sheffield','Cardiff','Belfast','Nottingham',
    'Newcastle','Leicester','Southampton','Oxford','Cambridge',
    'Coventry','Bradford','Derby','Portsmouth','Brighton','Reading',
    'Wolverhampton','Plymouth','Stoke-on-Trent','Sunderland','Other'
  ],
  'Ireland': [
    'Dublin','Cork','Galway','Limerick','Waterford','Drogheda',
    'Dundalk','Swords','Bray','Navan','Other'
  ],
  'United States': [
    'New York','Los Angeles','Chicago','Houston','Phoenix',
    'San Francisco','Seattle','Boston','Miami','Austin',
    'Dallas','Atlanta','Denver','Las Vegas','Portland',
    'San Diego','Minneapolis','Detroit','Nashville','Other'
  ],
  'Canada': [
    'Toronto','Vancouver','Montreal','Calgary','Ottawa',
    'Edmonton','Winnipeg','Quebec City','Hamilton','Kitchener','Other'
  ],
  'Australia': [
    'Sydney','Melbourne','Brisbane','Perth','Adelaide',
    'Gold Coast','Canberra','Hobart','Darwin','Other'
  ],
  'Germany': [
    'Berlin','Munich','Hamburg','Frankfurt','Cologne',
    'Stuttgart','Düsseldorf','Leipzig','Dortmund','Bremen','Other'
  ],
  'France': [
    'Paris','Lyon','Marseille','Toulouse','Nice',
    'Nantes','Strasbourg','Montpellier','Bordeaux','Lille','Other'
  ],
  'Netherlands': [
    'Amsterdam','Rotterdam','The Hague','Utrecht',
    'Eindhoven','Tilburg','Groningen','Almere','Other'
  ],
  'Spain': [
    'Madrid','Barcelona','Valencia','Seville','Bilbao',
    'Málaga','Zaragoza','Murcia','Palma','Other'
  ],
  'Poland': [
    'Warsaw','Krakow','Gdansk','Wroclaw','Poznan',
    'Lodz','Katowice','Szczecin','Other'
  ],
  'India': [
    'Mumbai','Delhi','Bangalore','Chennai','Hyderabad',
    'Pune','Kolkata','Ahmedabad','Surat','Jaipur','Other'
  ],
  'Pakistan': [
    'Karachi','Lahore','Islamabad','Rawalpindi','Faisalabad',
    'Multan','Peshawar','Quetta','Other'
  ],
  'Nigeria': [
    'Lagos','Abuja','Port Harcourt','Kano','Ibadan',
    'Kaduna','Benin City','Other'
  ],
  'South Africa': [
    'Johannesburg','Cape Town','Durban','Pretoria',
    'Port Elizabeth','Bloemfontein','Other'
  ],
  'United Arab Emirates': [
    'Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah','Other'
  ],
  'Singapore': ['Singapore','Other'],
  'New Zealand': [
    'Auckland','Wellington','Christchurch','Hamilton','Other'
  ],
  'Other': [] // triggers text input
};

const COUNTRIES = [
  'United Kingdom','Ireland','United States','Canada','Australia',
  'Germany','France','Netherlands','Spain','Poland','India',
  'Pakistan','Nigeria','South Africa','United Arab Emirates',
  'Singapore','New Zealand','Other'
];

/**
 * initLocationSelects(countryId, cityId, customCountryId, customCityId, savedCountry, savedCity)
 *
 * Wires up dynamic behaviour for a country→city pair.
 * Pass IDs of:
 *   countryId       – the <select> for country
 *   cityId          – the <select> for city
 *   customCountryId – the <input> shown when "Other" country is picked
 *   customCityId    – the <input> shown when "Other" city is picked
 *   savedCountry    – pre-selected country string (for edit mode)
 *   savedCity       – pre-selected city string (for edit mode)
 */
function initLocationSelects(countryId, cityId, customCountryId, customCityId, savedCountry='', savedCity='') {
  const countrySel  = document.getElementById(countryId);
  const citySel     = document.getElementById(cityId);
  const customCntry = document.getElementById(customCountryId);
  const customCity  = document.getElementById(customCityId);

  // Build country options
  countrySel.innerHTML = '<option value="">Select Country</option>' +
    COUNTRIES.map(c => `<option value="${c}" ${c===savedCountry?'selected':''}>${c}</option>`).join('');

  function populateCities(country, preselect='') {
    const cities = LOCATION_DATA[country] || [];
    if (!cities.length) {
      citySel.innerHTML = '<option value="">—</option>';
      citySel.disabled = true;
    } else {
      citySel.disabled = false;
      citySel.innerHTML = '<option value="">Select City</option>' +
        cities.map(c => `<option value="${c}" ${c===preselect?'selected':''}>${c}</option>`).join('');
    }
    // Show/hide custom city input
    const cityIsOther = preselect === 'Other' || (preselect && !cities.includes(preselect) && preselect !== '');
    toggleCustomCity(cityIsOther, preselect);
  }

  function toggleCustomCountry(show) {
    customCntry.style.display = show ? 'block' : 'none';
    customCntry.required = show;
    if (!show) customCntry.value = '';
  }

  function toggleCustomCity(show, prefill='') {
    customCity.style.display = show ? 'block' : 'none';
    customCity.required = show;
    if (show && prefill && prefill !== 'Other') customCity.value = prefill;
    else if (!show) customCity.value = '';
  }

  // Init on load
  if (savedCountry && savedCountry !== 'Other') {
    populateCities(savedCountry, savedCity);
  } else if (savedCountry === 'Other') {
    toggleCustomCountry(true);
    customCntry.value = savedCountry === 'Other' ? '' : savedCountry;
    citySel.innerHTML = '<option value="">—</option>';
    citySel.disabled = true;
    toggleCustomCity(true, savedCity);
  } else {
    citySel.innerHTML = '<option value="">Select Country first</option>';
    citySel.disabled = true;
  }

  // On country change
  countrySel.addEventListener('change', () => {
    const val = countrySel.value;
    if (val === 'Other') {
      toggleCustomCountry(true);
      citySel.innerHTML = '<option value="">—</option>';
      citySel.disabled = true;
      toggleCustomCity(true);
    } else {
      toggleCustomCountry(false);
      populateCities(val);
    }
  });

  // On city change
  citySel.addEventListener('change', () => {
    toggleCustomCity(citySel.value === 'Other');
  });

  // Helper to read final values
  return {
    getCountry: () => countrySel.value === 'Other' ? customCntry.value.trim() : countrySel.value,
    getCity:    () => {
      if (countrySel.value === 'Other') return customCity.value.trim();
      return citySel.value === 'Other' ? customCity.value.trim() : citySel.value;
    }
  };
}
