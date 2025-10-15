import React, { Component } from 'react'
import NewsCard from './NewsCard'
import Spiner from './Spiner';
import PropTypes from 'prop-types'
import InfiniteScroll from "react-infinite-scroll-component";

export class News extends Component {
    static defaultProps = {
        country: 'us',
        pageSize: 7
    };

    static propTypes = {
        country: PropTypes.string,
        pageSize: PropTypes.number,
        category: PropTypes.string
    };

    capitalizeFirstLetter = (string) => {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    constructor(props) {
        super(props);
        this.state = {
            articles: [],
            page: 1,
            loading: false,
            totalResults: 0
        }
        document.title = `FulNews-${this.capitalizeFirstLetter(this.props.category)}`
    }

    async update() {
        const url = `https://newsapi.org/v2/top-headlines?country=${this.props.country}&category=${this.props.category}&apiKey=${this.props.apikey}&page=${this.state.page}&pageSize=${this.props.pageSize}`;
        this.setState({ loading: true })
        const data = await fetch(url);
        const passData = await data.json();
        this.setState({
            articles: passData.articles,
            totalResults: passData.totalResults,
            loading: false
        });
    }

    async componentDidMount() {
        this.update();
    }

    fetchMoreData = async () => {
        this.props.setProgress(10)
        const nextpage = this.state.page + 1;
        const url = `https://newsapi.org/v2/top-headlines?country=${this.props.country}&category=${this.props.category}&apiKey=${this.props.apikey}&page=${nextpage}&pageSize=${this.props.pageSize}`;
        this.setState({ loading: true })
        const data = await fetch(url);
        this.props.setProgress(50)
        const passData = await data.json();
        this.setState({
            articles: this.state.articles.concat(passData.articles),
            totalResults: passData.totalResults,
            loading: false,
            page: nextpage
        });
        this.props.setProgress(100)
    }
    
    // handlerPreviousPage = async () => {
    //     await this.setState({ page: this.state.page - 1 })
    //     this.update()
    // }
    // handlerNextPage = async () => {
    //     await this.setState({
    //         page: this.state.page + 1
    //     })
    //     this.update()
    // }
    render() {
        return (
            <>
                <h1 className='text-center' style={{ margin: "25px", marginTop:"90px" }}>FulNews - Top {this.capitalizeFirstLetter(this.props.category)} Heading</h1>
                {this.state.loading && <Spiner />}
                <InfiniteScroll
                    dataLength={this.state.articles?.length || 0}
                    next={this.fetchMoreData}
                    hasMore={this.state.articles?.length !== this.state.totalResults}
                    loader={<Spiner />}
                >
                    <div className='container'>
                    <div className='row'>
                    {/* {!this.state.loading && this.state.articles.map((e) => { */}
                        {this.state.articles.map((e) => {
                            return <div className='col-md-4 mb-4' key={e.url}>
                                <NewsCard title={(e.title ?? 'No Title').slice(0, 45)}
                                    description={(e.description ?? 'No Description').slice(0, 88)} 
                                    imageUrl={e.urlToImage} 
                                    newsUrl={e.url} author={e.author} 
                                    date={e.publishedAt} source={e.source.name} />
                            </div>
                        })}
                    </div>
                    </div>
                </InfiniteScroll>
                {/* <div className='container d-flex justify-content-between'>
                    <button disabled={this.state.page <= 1} type="button" className="btn btn-dark" onClick={this.handlerPreviousPage}>&larr; Previous</button>
                    <button disabled={this.state.page + 1 > Math.ceil(this.state.totalResults / this.props.pageSize)} type="button" className="btn btn-dark" onClick={this.handlerNextPage}>Next &rarr; </button>
                </div> */}
                </>
        )
    }

}
export default News
